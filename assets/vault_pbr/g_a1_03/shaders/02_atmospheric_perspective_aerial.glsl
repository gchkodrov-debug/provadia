// ============================================================================
// PROVADIA COMMISSION G-A1-03 — CINEMATIC ATMOSPHERE & LIGHTING DEPARTMENT
// Module 02: Depth-Stratified Atmospheric Perspective (Aerial Perspective)
// Reference: Hillaire (EGSR 2020) Aerial Perspective Volume & Spectral Extinction
// ============================================================================

struct AerialPerspectiveResult {
    vec3 inScattering;
    vec3 transmittance;
};

// Computes physically coupled spectral extinction + directional in-scattering
// across foreground (0..25m), sanctuary (25..90m), citadel (90..450m), and horizon.
AerialPerspectiveResult ga103EvaluateAerialPerspective(
    vec3 cameraPosM,
    vec3 surfacePosM,
    vec3 sunDir,
    vec3 sunRadiance,
    vec3 moonDir,
    vec3 moonRadiance,
    vec3 skyAmbientColor,
    float aerialDensityScale,
    float heightFalloffInvM,
    float baseFloorY,
    float mieAnisotropyG
) {
    vec3 delta = surfacePosM - cameraPosM;
    float dist = length(delta);
    vec3 viewDir = delta / max(dist, 1e-4);

    // Exaggerate world-scale atmospheric perspective gently for cinematic depth separation
    // while keeping foreground numismatic reliefs (0..8 m) razor-crisp.
    float effectiveDist = max(0.0, dist - 2.5) * aerialDensityScale;

    // Closed-form altitude-attenuated optical path integral along ray:
    // int_0^D exp(-k * (h0 + s * vy)) ds
    float h0 = max(cameraPosM.y - baseFloorY, 0.0);
    float k = max(heightFalloffInvM, 1e-4);
    float kVy = k * viewDir.y;
    float heightIntegral;
    if (abs(kVy * effectiveDist) < 1e-3) {
        heightIntegral = effectiveDist * exp(-k * h0) * (1.0 - 0.5 * kVy * effectiveDist);
    } else {
        heightIntegral = exp(-k * h0) * (1.0 - exp(-kVy * effectiveDist)) / kVy;
    }
    heightIntegral = max(heightIntegral, 0.0);

    // Wavelength-dependent Rayleigh + warm golden aerosol extinction (1/m scaled for world space)
    vec3 sigmaRayleigh = vec3(0.00145, 0.00285, 0.00560);
    vec3 sigmaAerosol  = vec3(0.00210, 0.00195, 0.00175);
    vec3 tau = (sigmaRayleigh * effectiveDist * 0.45) + (sigmaAerosol * heightIntegral * 1.15);

    vec3 transmittance = clamp(exp(-tau), vec3(0.0), vec3(1.0));

    // Directional forward-scattering lobe (sun & moon) + sky ambient dome in-scattering
    float cosSun  = dot(viewDir, sunDir);
    float cosMoon = dot(viewDir, moonDir);
    float hgSun = (1.0 - mieAnisotropyG * mieAnisotropyG) /
                  (4.0 * 3.14159265 * pow(max(1.0 + mieAnisotropyG * mieAnisotropyG - 2.0 * mieAnisotropyG * cosSun, 1e-3), 1.5));
    float rayleighLobe = 0.059683 * (1.0 + cosSun * cosSun);
    float moonLobe = 0.079577 * pow(max(cosMoon * 0.5 + 0.5, 0.0), 4.0);

    vec3 sunInscatter  = sunRadiance * (rayleighLobe * vec3(0.55, 0.76, 1.0) + hgSun * vec3(1.0, 0.86, 0.66)) * 0.42;
    vec3 moonInscatter = moonRadiance * moonLobe * vec3(0.62, 0.78, 1.0) * 0.38;
    vec3 domeInscatter = skyAmbientColor * 0.62;

    AerialPerspectiveResult res;
    res.transmittance = transmittance;
    res.inScattering  = (sunInscatter + moonInscatter + domeInscatter) * (vec3(1.0) - transmittance);
    return res;
}

vec3 ga103ApplyAerialPerspective(vec3 surfaceLitColor, AerialPerspectiveResult ap) {
    return surfaceLitColor * ap.transmittance + ap.inScattering;
}
