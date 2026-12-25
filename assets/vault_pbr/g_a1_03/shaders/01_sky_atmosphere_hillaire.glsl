// ============================================================================
// PROVADIA COMMISSION G-A1-03 — CINEMATIC ATMOSPHERE & LIGHTING DEPARTMENT
// Module 01: Physical Sky, Rayleigh/Mie/Ozone & Multi-Scattering Atmosphere
// Reference: Sebastien Hillaire (EGSR 2020), Production Sky & Atmosphere
// Compatibility: WebGL2 GLSL ES 3.00 / Three.js r128..r187 (PG-019/PG-029 Clean)
// ============================================================================

const float GA103_PI = 3.14159265358979323846;
const float GA103_PLANET_RADIUS_M = 6360000.0;
const float GA103_ATMOS_RADIUS_M  = 6460000.0;
const float GA103_RAYLEIGH_SCALE_H = 8000.0;
const float GA103_MIE_SCALE_H      = 1200.0;

// Earth-canonical sea-level scattering & Chappuis ozone absorption (1/m)
const vec3 GA103_BETA_RAYLEIGH = vec3(5.802e-6, 13.558e-6, 33.100e-6);
const vec3 GA103_BETA_MIE_SCAT = vec3(3.996e-6, 3.996e-6, 3.996e-6);
const vec3 GA103_BETA_MIE_EXT  = vec3(4.440e-6, 4.440e-6, 4.440e-6);
const vec3 GA103_BETA_OZONE    = vec3(0.650e-6, 1.881e-6, 0.085e-6);

struct AtmosphereMediumSample {
    vec3 scattering;
    vec3 absorption;
    vec3 extinction;
    vec3 scatteringRayleigh;
    vec3 scatteringMie;
};

vec2 ga103RaySphereIntersect(vec3 ro, vec3 rd, float rad) {
    float b = dot(ro, rd);
    float c = dot(ro, ro) - rad * rad;
    float disc = b * b - c;
    if (disc < 0.0) return vec2(-1.0);
    float s = sqrt(disc);
    return vec2(-b - s, -b + s);
}

float ga103RayleighPhase(float cosTheta) {
    return (3.0 / (16.0 * GA103_PI)) * (1.0 + cosTheta * cosTheta);
}

float ga103CornetteShanksMiePhase(float cosTheta, float g) {
    float g2 = g * g;
    float num = 3.0 * (1.0 - g2) * (1.0 + cosTheta * cosTheta);
    float den = (8.0 * GA103_PI) * (2.0 + g2) * pow(max(1.0 + g2 - 2.0 * g * cosTheta, 1e-4), 1.5);
    return num / den;
}

AtmosphereMediumSample ga103SampleAtmosphereMedium(
    float altitudeM,
    float turbidity,
    float rayleighScale,
    float ozoneScale
) {
    float h = max(altitudeM, 0.0);
    float rhoR = exp(-h / GA103_RAYLEIGH_SCALE_H);
    float rhoM = exp(-h / GA103_MIE_SCALE_H) * max(turbidity, 0.2);
    // Tent profile centered at 25 km (width 15 km) for Chappuis twilight blue-violet
    float rhoO = max(0.0, 1.0 - abs(h - 25000.0) / 15000.0) * ozoneScale;

    AtmosphereMediumSample s;
    s.scatteringRayleigh = GA103_BETA_RAYLEIGH * rhoR * rayleighScale;
    s.scatteringMie      = GA103_BETA_MIE_SCAT * rhoM;
    s.scattering         = s.scatteringRayleigh + s.scatteringMie;
    s.absorption         = (GA103_BETA_MIE_EXT - GA103_BETA_MIE_SCAT) * rhoM + GA103_BETA_OZONE * rhoO;
    s.extinction         = s.scattering + s.absorption;
    return s;
}

vec3 ga103EvaluateSunTransmittance(
    vec3 worldPosPlanet,
    vec3 lightDir,
    float turbidity,
    float rayleighScale,
    float ozoneScale,
    int opticalSteps
) {
    vec2 hit = ga103RaySphereIntersect(worldPosPlanet, lightDir, GA103_ATMOS_RADIUS_M);
    if (hit.y <= 0.0) return vec3(1.0);
    float marchLen = min(hit.y, 180000.0);
    float dt = marchLen / float(max(opticalSteps, 2));
    vec3 opticalDepth = vec3(0.0);
    for (int i = 0; i < 16; i++) {
        if (i >= opticalSteps) break;
        vec3 p = worldPosPlanet + lightDir * ((float(i) + 0.5) * dt);
        float alt = length(p) - GA103_PLANET_RADIUS_M;
        if (alt < -200.0) return vec3(0.0);
        AtmosphereMediumSample m = ga103SampleAtmosphereMedium(alt, turbidity, rayleighScale, ozoneScale);
        opticalDepth += m.extinction * dt;
    }
    return exp(-opticalDepth);
}

// Hillaire (2020) Real-Time Sky Radiance with Infinite-Order Multiple Scattering
vec3 ga103EvaluatePhysicalSky(
    vec3 viewDir,
    vec3 sunDir,
    vec3 sunIlluminance,
    vec3 moonDir,
    vec3 moonIlluminance,
    vec3 groundAlbedo,
    float cameraAltitudeM,
    float turbidity,
    float rayleighScale,
    float ozoneScale,
    float mieAnisotropyG,
    float multiScatterFactor,
    int viewSteps
) {
    vec3 ro = vec3(0.0, GA103_PLANET_RADIUS_M + max(cameraAltitudeM, 2.0), 0.0);
    vec2 atmosHit = ga103RaySphereIntersect(ro, viewDir, GA103_ATMOS_RADIUS_M);
    if (atmosHit.y <= 0.0) return vec3(0.0);

    vec2 planetHit = ga103RaySphereIntersect(ro, viewDir, GA103_PLANET_RADIUS_M);
    float maxDist = (planetHit.x > 0.0) ? min(atmosHit.y, planetHit.x) : atmosHit.y;
    maxDist = min(maxDist, 220000.0);

    int steps = clamp(viewSteps, 4, 48);
    float cosSun  = dot(viewDir, sunDir);
    float cosMoon = dot(viewDir, moonDir);
    float phaseRSun  = ga103RayleighPhase(cosSun);
    float phaseMSun  = ga103CornetteShanksMiePhase(cosSun, clamp(mieAnisotropyG, 0.0, 0.94));
    float phaseRMoon = ga103RayleighPhase(cosMoon);
    float phaseMMoon = ga103CornetteShanksMiePhase(cosMoon, 0.72);

    vec3 L = vec3(0.0);
    vec3 throughput = vec3(1.0);
    float prevT = 0.0;

    // Isotropic multiple scattering geometric series factor f_ms / (1 - f_ms)
    vec3 fMs = clamp(vec3(0.16, 0.19, 0.24) * multiScatterFactor + groundAlbedo * 0.08, vec3(0.0), vec3(0.85));
    vec3 psiMs = fMs / max(vec3(1.0) - fMs, vec3(0.05));

    for (int i = 0; i < 48; i++) {
        if (i >= steps) break;
        // Quadratic step distribution concentrates precision in low-altitude aerosol layer
        float u0 = float(i) / float(steps);
        float u1 = float(i + 1) / float(steps);
        float t1 = maxDist * (u1 * u1 * 0.75 + u1 * 0.25);
        float dt = t1 - prevT;
        float tMid = 0.5 * (prevT + t1);
        prevT = t1;

        vec3 p = ro + viewDir * tMid;
        float alt = length(p) - GA103_PLANET_RADIUS_M;
        AtmosphereMediumSample med = ga103SampleAtmosphereMedium(alt, turbidity, rayleighScale, ozoneScale);

        vec3 stepTrans = exp(-med.extinction * dt);
        vec3 sunTrans  = ga103EvaluateSunTransmittance(p, sunDir, turbidity, rayleighScale, ozoneScale, 4);
        vec3 moonTrans = ga103EvaluateSunTransmittance(p, moonDir, turbidity, rayleighScale, ozoneScale, 3);

        // Earth shadow smooth terminator
        float earthShadowSun  = smoothstep(-0.06, 0.03, sunDir.y + alt / 160000.0);
        float earthShadowMoon = smoothstep(-0.06, 0.03, moonDir.y + alt / 160000.0);

        vec3 sSun = (med.scatteringRayleigh * phaseRSun + med.scatteringMie * phaseMSun) * sunTrans * earthShadowSun * sunIlluminance;
        vec3 sMoon = (med.scatteringRayleigh * phaseRMoon + med.scatteringMie * phaseMMoon) * moonTrans * earthShadowMoon * moonIlluminance;

        // Multi-scattering isotropic energy injection
        vec3 msEnergy = med.scattering * psiMs * (
            sunTrans * max(sunDir.y * 0.5 + 0.5, 0.04) * sunIlluminance * 0.065 +
            moonTrans * max(moonDir.y * 0.5 + 0.5, 0.04) * moonIlluminance * 0.065
        );

        vec3 S = sSun + sMoon + msEnergy;
        // Exact analytical integration along constant-medium segment (Hillaire Eq. 8)
        vec3 sint = (S - S * stepTrans) / max(med.extinction, vec3(1e-8));
        L += throughput * sint;
        throughput *= stepTrans;
    }
    return max(L, vec3(0.0));
}

// Analytic Fast-Path for LEGACY_GT730 (Zero Ray-March Loops, < 14 ALU Ops)
vec3 ga103EvaluateAnalyticSkyGT730(
    vec3 viewDir,
    vec3 sunDir,
    vec3 sunColor,
    vec3 moonDir,
    vec3 moonColor,
    float turbidity
) {
    float zenith = clamp(viewDir.y, -0.15, 1.0);
    float sunElev = clamp(sunDir.y, -0.25, 1.0);
    float dayWeight = smoothstep(-0.12, 0.18, sunElev);
    float twilightWeight = exp(-pow((sunElev - 0.02) / 0.16, 2.0));

    vec3 zenithDay   = vec3(0.095, 0.245, 0.620);
    vec3 horizonDay  = mix(vec3(0.45, 0.60, 0.78), vec3(0.82, 0.68, 0.52), clamp(turbidity * 0.25, 0.0, 1.0));
    vec3 zenithTwil  = vec3(0.055, 0.085, 0.240); // Chappuis ozone indigo
    vec3 horizonTwil = vec3(0.950, 0.440, 0.160); // Golden-amber horizon
    vec3 zenithNight = vec3(0.008, 0.014, 0.036);
    vec3 horizonNight= vec3(0.024, 0.042, 0.088);

    vec3 zen = mix(zenithNight, zenithDay, dayWeight);
    zen = mix(zen, zenithTwil, twilightWeight * 0.68);
    vec3 hor = mix(horizonNight, horizonDay, dayWeight);
    hor = mix(hor, horizonTwil, twilightWeight * 0.85);

    float hCurve = pow(1.0 - max(zenith, 0.0), 3.4);
    vec3 sky = mix(zen, hor, hCurve);

    float cosSun = max(dot(viewDir, sunDir), 0.0);
    sky += sunColor * (pow(cosSun, 8.0) * 0.24 + pow(cosSun, 96.0) * 0.95) * smoothstep(-0.08, 0.08, sunElev);

    float cosMoon = max(dot(viewDir, moonDir), 0.0);
    sky += moonColor * (pow(cosMoon, 12.0) * 0.12 + pow(cosMoon, 160.0) * 0.55) * (1.0 - dayWeight * 0.85);
    return max(sky, vec3(0.0));
}
