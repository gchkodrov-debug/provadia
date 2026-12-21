// PROVADIA v72.0.0 — Upgrade 1/5: Read-Only Defensive Binary Header Inspector (ELF / PE / .NET CLR)
// Modeled on morluto/rea (MIT clean-room principles): pure read-only metadata extraction.
// ZERO binary execution | ZERO exploit logic | ZERO mutation of inspected files.
// Sole Credit: "A PROVADIA Production."

import crypto from 'node:crypto';
import fs from 'node:fs';

const ELF_MACHINES = Object.freeze({
  0x03: 'x86 (EM_386)',
  0x28: 'ARM32 (EM_ARM)',
  0x3e: 'x86_64 (EM_X86_64)',
  0xb7: 'AArch64 (EM_AARCH64)',
  0xf3: 'RISC-V (EM_RISCV)',
});

const ELF_TYPES = Object.freeze({
  1: 'ET_REL (Relocatable)',
  2: 'ET_EXEC (Executable)',
  3: 'ET_DYN (Shared Object / PIE)',
  4: 'ET_CORE (Core Dump)',
});

const PE_MACHINES = Object.freeze({
  0x014c: 'x86 (IMAGE_FILE_MACHINE_I386)',
  0x8664: 'x86_64 (IMAGE_FILE_MACHINE_AMD64)',
  0xaa64: 'ARM64 (IMAGE_FILE_MACHINE_ARM64)',
});

const PE_SUBSYSTEMS = Object.freeze({
  1: 'NATIVE',
  2: 'WINDOWS_GUI',
  3: 'WINDOWS_CUI (Console)',
  9: 'WINDOWS_CE_GUI',
  10: 'EFI_APPLICATION',
});

function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function readU16(buf, offset, le) {
  if (offset + 2 > buf.length) return 0;
  return le ? buf.readUInt16LE(offset) : buf.readUInt16BE(offset);
}

function readU32(buf, offset, le) {
  if (offset + 4 > buf.length) return 0;
  return le ? buf.readUInt32LE(offset) : buf.readUInt32BE(offset);
}

function readU64Big(buf, offset, le) {
  if (offset + 8 > buf.length) return 0n;
  return le ? buf.readBigUInt64LE(offset) : buf.readBigUInt64BE(offset);
}

function parseElfMetadata(buf) {
  if (buf.length < 52 || buf[0] !== 0x7f || buf[1] !== 0x45 || buf[2] !== 0x4c || buf[3] !== 0x46) {
    return null;
  }
  const eiClass = buf[4]; // 1 = 32-bit, 2 = 64-bit
  const eiData = buf[5];  // 1 = little-endian, 2 = big-endian
  const is64 = eiClass === 2;
  const le = eiData !== 2;

  const eType = readU16(buf, 16, le);
  const eMachine = readU16(buf, 18, le);
  const entryBig = is64 ? readU64Big(buf, 24, le) : BigInt(readU32(buf, 24, le));
  const phOff = Number(is64 ? readU64Big(buf, 32, le) : BigInt(readU32(buf, 28, le)));
  const shOff = Number(is64 ? readU64Big(buf, 40, le) : BigInt(readU32(buf, 32, le)));
  const phEntSize = readU16(buf, is64 ? 54 : 42, le);
  const phNum = readU16(buf, is64 ? 56 : 44, le);
  const shNum = readU16(buf, is64 ? 60 : 48, le);

  // Inspect Program Headers for defensive hardening flags (PT_GNU_STACK NX, PT_GNU_RELRO, PT_INTERP)
  let gnuStackNonExecutable = null;
  let hasGnuRelro = false;
  let hasDynamicSegment = false;
  const maxPh = Math.min(phNum, 64);

  if (phOff > 0 && phEntSize >= (is64 ? 56 : 32)) {
    for (let i = 0; i < maxPh; i += 1) {
      const base = phOff + i * phEntSize;
      if (base + phEntSize > buf.length) break;
      const pType = readU32(buf, base, le);
      const pFlags = is64 ? readU32(buf, base + 4, le) : readU32(buf, base + 24, le);
      if (pType === 2) hasDynamicSegment = true; // PT_DYNAMIC
      if (pType === 0x6474e551) {
        // PT_GNU_STACK: PF_X is bit 0 (0x1)
        gnuStackNonExecutable = (pFlags & 0x1) === 0;
      }
      if (pType === 0x6474e552) {
        hasGnuRelro = true; // PT_GNU_RELRO
      }
    }
  }

  return {
    format: is64 ? 'ELF64' : 'ELF32',
    endianness: le ? 'LITTLE_ENDIAN' : 'BIG_ENDIAN',
    osAbiCode: buf[7],
    typeCode: eType,
    typeName: ELF_TYPES[eType] || `UNKNOWN_ET_${eType}`,
    machineCode: eMachine,
    architecture: ELF_MACHINES[eMachine] || `UNKNOWN_EM_0x${eMachine.toString(16)}`,
    entryPointHex: `0x${entryBig.toString(16)}`,
    programHeaderCount: phNum,
    sectionHeaderCount: shNum,
    sectionTableOffset: shOff,
    defensiveHardening: {
      pieCandidate: eType === 3 && hasDynamicSegment,
      nxStackEnabled: gnuStackNonExecutable,
      gnuRelroPresent: hasGnuRelro,
    },
  };
}

function rvaToFileOffset(rva, sections) {
  for (const s of sections) {
    const endV = s.virtualAddress + Math.max(s.virtualSize, s.sizeOfRawData);
    if (rva >= s.virtualAddress && rva < endV) {
      return s.pointerToRawData + (rva - s.virtualAddress);
    }
  }
  return null;
}

function parsePeAndDotNetMetadata(buf) {
  if (buf.length < 64 || buf[0] !== 0x4d || buf[1] !== 0x5a) {
    return null; // Not 'MZ'
  }
  const peOffset = buf.readUInt32LE(0x3c);
  if (peOffset < 0x40 || peOffset + 24 > buf.length) {
    return { format: 'DOS_MZ_STUB', validPeSignature: false };
  }
  if (
    buf[peOffset] !== 0x50 ||
    buf[peOffset + 1] !== 0x45 ||
    buf[peOffset + 2] !== 0x00 ||
    buf[peOffset + 3] !== 0x00
  ) {
    return { format: 'DOS_MZ_NON_PE', validPeSignature: false };
  }

  const coffOffset = peOffset + 4;
  const machine = buf.readUInt16LE(coffOffset);
  const numberOfSections = buf.readUInt16LE(coffOffset + 2);
  const timeDateStamp = buf.readUInt32LE(coffOffset + 4);
  const sizeOfOptionalHeader = buf.readUInt16LE(coffOffset + 16);
  const characteristics = buf.readUInt16LE(coffOffset + 18);

  const optOffset = coffOffset + 20;
  if (sizeOfOptionalHeader < 24 || optOffset + sizeOfOptionalHeader > buf.length) {
    return {
      format: 'PE_COFF',
      validPeSignature: true,
      architecture: PE_MACHINES[machine] || `0x${machine.toString(16)}`,
      numberOfSections,
    };
  }

  const optMagic = buf.readUInt16LE(optOffset);
  const isPe32Plus = optMagic === 0x20b; // PE32+ (64-bit) vs 0x10b PE32 (32-bit)
  const entryPointRva = buf.readUInt32LE(optOffset + 16);
  const imageBaseBig = isPe32Plus
    ? buf.readBigUInt64LE(optOffset + 24)
    : BigInt(buf.readUInt32LE(optOffset + 28));
  const subsystem = buf.readUInt16LE(optOffset + 68);
  const dllCharacteristics = buf.readUInt16LE(optOffset + 70);
  const numRvaAndSizesOffset = isPe32Plus ? optOffset + 108 : optOffset + 92;
  const numberOfRvaAndSizes =
    numRvaAndSizesOffset + 4 <= buf.length ? buf.readUInt32LE(numRvaAndSizesOffset) : 0;
  const dataDirOffset = numRvaAndSizesOffset + 4;

  // Parse Section Headers
  const sectionTableOffset = optOffset + sizeOfOptionalHeader;
  const sections = [];
  const maxSec = Math.min(numberOfSections, 48);
  for (let i = 0; i < maxSec; i += 1) {
    const sOff = sectionTableOffset + i * 40;
    if (sOff + 40 > buf.length) break;
    const rawName = buf.subarray(sOff, sOff + 8);
    const nulIdx = rawName.indexOf(0);
    const name = (nulIdx >= 0 ? rawName.subarray(0, nulIdx) : rawName).toString('ascii');
    const virtualSize = buf.readUInt32LE(sOff + 8);
    const virtualAddress = buf.readUInt32LE(sOff + 12);
    const sizeOfRawData = buf.readUInt32LE(sOff + 16);
    const pointerToRawData = buf.readUInt32LE(sOff + 20);
    const secChars = buf.readUInt32LE(sOff + 36);
    sections.push({
      name,
      virtualSize,
      virtualAddress,
      sizeOfRawData,
      pointerToRawData,
      executable: (secChars & 0x20000000) !== 0,
      writable: (secChars & 0x80000000) !== 0,
    });
  }

  // Check DataDirectory[14] (COM / .NET CLR Runtime Header)
  let dotNetClr = { isDotNetAssembly: false };
  if (numberOfRvaAndSizes >= 15 && dataDirOffset + 15 * 8 <= buf.length) {
    const clrRva = buf.readUInt32LE(dataDirOffset + 14 * 8);
    const clrSize = buf.readUInt32LE(dataDirOffset + 14 * 8 + 4);
    if (clrRva > 0 && clrSize >= 72) {
      const clrFileOff = rvaToFileOffset(clrRva, sections);
      if (clrFileOff !== null && clrFileOff + 72 <= buf.length) {
        const cb = buf.readUInt32LE(clrFileOff);
        const majorRt = buf.readUInt16LE(clrFileOff + 4);
        const minorRt = buf.readUInt16LE(clrFileOff + 6);
        const metaRva = buf.readUInt32LE(clrFileOff + 8);
        const metaSize = buf.readUInt32LE(clrFileOff + 12);
        const corFlags = buf.readUInt32LE(clrFileOff + 16);

        let metadataVersionString = null;
        let bsjbSignatureValid = false;
        const metaFileOff = rvaToFileOffset(metaRva, sections);
        if (metaFileOff !== null && metaFileOff + 16 <= buf.length) {
          const sig = buf.readUInt32LE(metaFileOff); // 'BSJB' = 0x424a5342
          if (sig === 0x424a5342) {
            bsjbSignatureValid = true;
            const verLen = Math.min(64, buf.readUInt32LE(metaFileOff + 12));
            if (metaFileOff + 16 + verLen <= buf.length) {
              const rawVer = buf.subarray(metaFileOff + 16, metaFileOff + 16 + verLen);
              const zIdx = rawVer.indexOf(0);
              metadataVersionString = (zIdx >= 0 ? rawVer.subarray(0, zIdx) : rawVer).toString('utf8');
            }
          }
        }

        dotNetClr = {
          isDotNetAssembly: true,
          headerSizeCb: cb,
          clrHeaderRuntimeVersion: `${majorRt}.${minorRt}`,
          metadataRvaHex: `0x${metaRva.toString(16)}`,
          metadataSizeBytes: metaSize,
          bsjbSignatureValid,
          targetFrameworkMetadataVersion: metadataVersionString,
          ilOnly: (corFlags & 0x00000001) !== 0,
          requires32Bit: (corFlags & 0x00000002) !== 0,
          strongNameSigned: (corFlags & 0x00000008) !== 0,
        };
      } else {
        dotNetClr = { isDotNetAssembly: true, clrRvaHex: `0x${clrRva.toString(16)}`, clrSize };
      }
    }
  }

  return {
    format: dotNetClr.isDotNetAssembly ? (isPe32Plus ? 'PE32+_DOTNET_CLR' : 'PE32_DOTNET_CLR') : (isPe32Plus ? 'PE32+' : 'PE32'),
    validPeSignature: true,
    architecture: PE_MACHINES[machine] || `0x${machine.toString(16)}`,
    is64Bit: isPe32Plus,
    isDll: (characteristics & 0x2000) !== 0,
    timeDateStampEpochSec: timeDateStamp,
    entryPointRvaHex: `0x${entryPointRva.toString(16)}`,
    imageBaseHex: `0x${imageBaseBig.toString(16)}`,
    subsystem: PE_SUBSYSTEMS[subsystem] || `SUBSYSTEM_${subsystem}`,
    sectionCount: sections.length,
    sections: sections.map((s) => ({
      name: s.name,
      virtualAddressHex: `0x${s.virtualAddress.toString(16)}`,
      virtualSize: s.virtualSize,
      executable: s.executable,
      writable: s.writable,
    })),
    defensiveHardening: {
      aslrDynamicBase: (dllCharacteristics & 0x0040) !== 0,
      depNxCompat: (dllCharacteristics & 0x0100) !== 0,
      highEntropyVa64: (dllCharacteristics & 0x0020) !== 0,
      controlFlowGuard: (dllCharacteristics & 0x4000) !== 0,
      writableAndExecutableSections: sections.filter((s) => s.executable && s.writable).map((s) => s.name),
    },
    dotNetClr,
  };
}

/**
 * Read-only binary header inspection for ELF, PE32/PE32+, and .NET CLR assemblies.
 * Accepts either a local file path or an in-memory Buffer/Uint8Array.
 */
export function inspectBinaryHeaderMetadata(pathOrBuffer, { maxReadBytes = 2 * 1024 * 1024 } = {}) {
  let buf;
  let sourceLabel = 'inline_buffer';
  let totalFileBytes = 0;

  if (Buffer.isBuffer(pathOrBuffer) || pathOrBuffer instanceof Uint8Array) {
    buf = Buffer.from(pathOrBuffer);
    totalFileBytes = buf.length;
  } else if (typeof pathOrBuffer === 'string') {
    sourceLabel = pathOrBuffer;
    const st = fs.statSync(pathOrBuffer);
    totalFileBytes = st.size;
    const readLen = Math.min(st.size, maxReadBytes);
    buf = Buffer.alloc(readLen);
    const fd = fs.openSync(pathOrBuffer, 'r');
    try {
      fs.readSync(fd, buf, 0, readLen, 0);
    } finally {
      fs.closeSync(fd);
    }
  } else {
    throw new Error('REA_BINARY_INSPECT_INVALID_INPUT: Expected local file path or Buffer/Uint8Array');
  }

  const sampledSha256 = sha256Buffer(buf);
  const elf = parseElfMetadata(buf);
  if (elf) {
    return {
      ok: true,
      readOnlyDefensive: true,
      source: sourceLabel,
      totalFileBytes,
      sampledBytes: buf.length,
      sampledSha256,
      ...elf,
    };
  }

  const pe = parsePeAndDotNetMetadata(buf);
  if (pe) {
    return {
      ok: true,
      readOnlyDefensive: true,
      source: sourceLabel,
      totalFileBytes,
      sampledBytes: buf.length,
      sampledSha256,
      ...pe,
    };
  }

  const isWasm =
    buf.length >= 8 &&
    buf[0] === 0x00 &&
    buf[1] === 0x61 &&
    buf[2] === 0x73 &&
    buf[3] === 0x6d;

  return {
    ok: true,
    readOnlyDefensive: true,
    source: sourceLabel,
    totalFileBytes,
    sampledBytes: buf.length,
    sampledSha256,
    format: isWasm ? 'WASM_BINARY' : 'UNKNOWN_BINARY_OR_TEXT',
    wasmVersion: isWasm ? buf.readUInt32LE(4) : null,
  };
}

/**
 * Builds a tiny synthetic valid PE32 + .NET CLR BSJB header buffer strictly for read-only unit testing
 * (0 executable machine instructions, pure header struct test vector).
 */
export function buildSyntheticDotNetPeHeaderFixture() {
  const buf = Buffer.alloc(1024, 0);
  // DOS Header 'MZ'
  buf.write('MZ', 0, 'ascii');
  buf.writeUInt32LE(0x80, 0x3c); // e_lfanew = 0x80

  // PE Signature 'PE\0\0'
  buf.write('PE\0\0', 0x80, 'ascii');
  const coff = 0x84;
  buf.writeUInt16LE(0x014c, coff);     // Machine = x86
  buf.writeUInt16LE(1, coff + 2);      // NumberOfSections = 1
  buf.writeUInt32LE(1766350000, coff + 4);
  buf.writeUInt16LE(224, coff + 16);   // SizeOfOptionalHeader (PE32 = 224)
  buf.writeUInt16LE(0x0102, coff + 18);

  // Optional Header PE32 (0x10b)
  const opt = coff + 20; // 0x98
  buf.writeUInt16LE(0x010b, opt);
  buf.writeUInt32LE(0x2000, opt + 16); // AddressOfEntryPoint
  buf.writeUInt32LE(0x00400000, opt + 28); // ImageBase
  buf.writeUInt16LE(3, opt + 68);      // WINDOWS_CUI
  buf.writeUInt16LE(0x0140, opt + 70); // ASLR + DEP
  buf.writeUInt32LE(16, opt + 92);     // NumberOfRvaAndSizes = 16

  // DataDirectory[14] (.NET CLR Runtime Header) at RVA 0x2008, size 72
  const dd14 = opt + 96 + 14 * 8;
  buf.writeUInt32LE(0x2008, dd14);
  buf.writeUInt32LE(72, dd14 + 4);

  // Section Header '.text' mapping VirtualAddress 0x2000 -> PointerToRawData 0x200
  const sec = opt + 224; // 0x178
  buf.write('.text', sec, 'ascii');
  buf.writeUInt32LE(0x200, sec + 8);   // VirtualSize
  buf.writeUInt32LE(0x2000, sec + 12); // VirtualAddress
  buf.writeUInt32LE(0x200, sec + 16);  // SizeOfRawData
  buf.writeUInt32LE(0x200, sec + 20);  // PointerToRawData
  buf.writeUInt32LE(0x60000020, sec + 36); // Read + Execute (not writable)

  // IMAGE_COR20_HEADER at file offset 0x208 (RVA 0x2008)
  const clr = 0x208;
  buf.writeUInt32LE(72, clr);          // cb = 72
  buf.writeUInt16LE(2, clr + 4);       // MajorRuntimeVersion = 2
  buf.writeUInt16LE(5, clr + 6);       // MinorRuntimeVersion = 5
  buf.writeUInt32LE(0x2060, clr + 8);  // MetaData RVA = 0x2060 -> file offset 0x260
  buf.writeUInt32LE(64, clr + 12);     // MetaData Size
  buf.writeUInt32LE(0x00000001, clr + 16); // COMIMAGE_FLAGS_ILONLY

  // CLI Metadata Root 'BSJB' at file offset 0x260
  const meta = 0x260;
  buf.writeUInt32LE(0x424a5342, meta); // 'BSJB'
  buf.writeUInt16LE(1, meta + 4);
  buf.writeUInt16LE(1, meta + 6);
  const verStr = 'v4.0.30319\0\0';
  buf.writeUInt32LE(verStr.length, meta + 12);
  buf.write(verStr, meta + 16, 'utf8');

  return buf;
}
