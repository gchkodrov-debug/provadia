// Section 13 (#226-#230: SUITE-ARCH-500) — Suites, Mega-Bundle & 500 Deterministic Modules Registry
// Global Sequential IDs: MOD-7677..MOD-8176 (AR1-01..AR5-100)
// A PROVADIA Production.

export const FOUNDER_LIVE_CHECKOUT_GATE = 'REHEARSAL';
export const SIGN_ALLOWED = false;
export const CUSTOM_BRIDGE_FROZEN = true;
export const STRICT_MODULE_BOUNDARY = true;
export const SOLE_PRODUCTION_CREDIT = 'A PROVADIA Production.';
export const PUBLIC_IDENTITY_BADGE = 'Citizen Passport';

export const AI_SURFER_7_STAGES = Object.freeze([
  'PRESENT',
  'AWAKEN',
  'SEPARATE',
  'REVEAL',
  'EXPLAIN',
  'DEMONSTRATE',
  'REASSEMBLE',
]);

export const LANE_META = Object.freeze({
  laneId: 10,
  name: 'lane10_architecture_500',
  section: 13,
  title: 'Section 13 — Architecture, Civil, Structural, Bridge, HSR, TBM & Smart-City Mega-Infrastructure (SUITE-ARCH-500)',
  megaBundleCode: 'SUITE-ARCH-500',
  suites: Object.freeze([226, 230]),
  softwareIds: Object.freeze([226, 227, 228, 229, 230]),
  sequentialModuleRange: Object.freeze(['MOD-7677', 'MOD-8176']),
  suiteCount: 5,
  modulesPerSuite: 100,
  moduleCount: 500,
  track: 'NON_WEB3',
  regime: 'REGIME_A_4RAIL',
  recurringCloudBurnUsdCentsPerMonth: '0',
  recurringCloudBurnLabel: '$0.00/mo',
  strictModuleBoundary: true,
  checkoutGate: FOUNDER_LIVE_CHECKOUT_GATE,
  signAllowed: SIGN_ALLOWED,
  customBridgeFrozen: CUSTOM_BRIDGE_FROZEN,
  publicIdentityBadge: PUBLIC_IDENTITY_BADGE,
  credit: SOLE_PRODUCTION_CREDIT,
});

export const SUITES_REGISTRY = Object.freeze([
  Object.freeze({
    softwareId: 226,
    code: 'SUITE-ARCH-1M-10M',
    suiteCode: 'SUITE-ARCH-1M-10M',
    modulePrefix: 'AR1',
    moduleRange: Object.freeze(['AR1-01', 'AR1-100']),
    sequentialRange: Object.freeze(['MOD-7677', 'MOD-7776']),
    moduleCount: 100,
    valuationBand: '$1M-$10M',
    title: 'SUITE-ARCH-1M-10M ($1M-$10M Residential, Custom Homes, Townhouses & Light Commercial BIM)',
    track: 'NON_WEB3',
    regime: 'REGIME_A_4RAIL',
    retailUsdCents: '299900',
    coinDiscountBps: '1000',
    coinPriceUsdCents: '269910',
    recurringCloudBurnLabel: '$0.00/mo',
    driveVideoSkin: Object.freeze({
      fileName: 'PROVADIA_DIGITAL_CITY_Stage1_Walkthrough_12s_1080p_24fps.mp4',
      driveFileId: '1wAm4F7jnkeOd-pzhl-66FsQCSEUw7mYf',
      driveUrl: 'https://drive.google.com/file/d/1wAm4F7jnkeOd-pzhl-66FsQCSEUw7mYf/view',
      sizeLabel: '22.5 MB',
      resolution: '1080p 24fps MP4',
    }),
  }),
  Object.freeze({
    softwareId: 227,
    code: 'SUITE-ARCH-10M-100M',
    suiteCode: 'SUITE-ARCH-10M-100M',
    modulePrefix: 'AR2',
    moduleRange: Object.freeze(['AR2-01', 'AR2-100']),
    sequentialRange: Object.freeze(['MOD-7777', 'MOD-7876']),
    moduleCount: 100,
    valuationBand: '$10M-$100M',
    title: 'SUITE-ARCH-10M-100M ($10M-$100M Mid-Rise Commercial, Mixed-Use, Hospitals & Schools)',
    track: 'NON_WEB3',
    regime: 'REGIME_A_4RAIL',
    retailUsdCents: '699900',
    coinDiscountBps: '1000',
    coinPriceUsdCents: '629910',
    recurringCloudBurnLabel: '$0.00/mo',
    driveVideoSkin: Object.freeze({
      fileName: 'PROVADIA_DIGITAL_CITY_v2_Full29_Walkthrough_12s_1080p_24fps.mp4',
      driveFileId: '1nZHW0L-oxiwTxIqCkW5EMQkO51qrhRxP',
      driveUrl: 'https://drive.google.com/file/d/1nZHW0L-oxiwTxIqCkW5EMQkO51qrhRxP/view',
      sizeLabel: '23.2 MB',
      resolution: '1080p 24fps MP4',
    }),
  }),
  Object.freeze({
    softwareId: 228,
    code: 'SUITE-ARCH-100M-500M',
    suiteCode: 'SUITE-ARCH-100M-500M',
    modulePrefix: 'AR3',
    moduleRange: Object.freeze(['AR3-01', 'AR3-100']),
    sequentialRange: Object.freeze(['MOD-7877', 'MOD-7976']),
    moduleCount: 100,
    valuationBand: '$100M-$500M',
    title: 'SUITE-ARCH-100M-500M ($100M-$500M Supertall Skyscrapers, Stadiums & Wind/Seismic Core)',
    track: 'NON_WEB3',
    regime: 'REGIME_A_4RAIL',
    retailUsdCents: '1499900',
    coinDiscountBps: '1000',
    coinPriceUsdCents: '1349910',
    recurringCloudBurnLabel: '$0.00/mo',
    driveVideoSkin: Object.freeze({
      fileName: 'PROVADIA_W15_AI_CITY_LIVE_HOLOGRAM_42S_4K.mp4',
      driveFileId: '19ymsuvLkeyof8kFNmTq6bhkJ4AyR25MT',
      driveUrl: 'https://drive.google.com/file/d/19ymsuvLkeyof8kFNmTq6bhkJ4AyR25MT/view',
      sizeLabel: '127.3 MB',
      resolution: '4K MP4',
    }),
  }),
  Object.freeze({
    softwareId: 229,
    code: 'SUITE-ARCH-500M-1B',
    suiteCode: 'SUITE-ARCH-500M-1B',
    modulePrefix: 'AR4',
    moduleRange: Object.freeze(['AR4-01', 'AR4-100']),
    sequentialRange: Object.freeze(['MOD-7977', 'MOD-8076']),
    moduleCount: 100,
    valuationBand: '$500M-$1B',
    title: 'SUITE-ARCH-500M-1B ($500M-$1B Long-Span Bridges, High-Speed Railways & TBM Deep Tunnels)',
    track: 'NON_WEB3',
    regime: 'REGIME_A_4RAIL',
    retailUsdCents: '2499900',
    coinDiscountBps: '1000',
    coinPriceUsdCents: '2249910',
    recurringCloudBurnLabel: '$0.00/mo',
    driveVideoSkin: Object.freeze({
      fileName: 'PROVADIA_W15_AGENTS_CITY_238_SURFER_HOLOGRAM_42S_4K.mp4',
      driveFileId: '1A1lDZ1QG2FxyRCH7r17tJffT9HnXYDlF',
      driveUrl: 'https://drive.google.com/file/d/1A1lDZ1QG2FxyRCH7r17tJffT9HnXYDlF/view',
      sizeLabel: '141.5 MB',
      resolution: '4K MP4',
    }),
  }),
  Object.freeze({
    softwareId: 230,
    code: 'SUITE-ARCH-1B-10B',
    suiteCode: 'SUITE-ARCH-1B-10B',
    modulePrefix: 'AR5',
    moduleRange: Object.freeze(['AR5-01', 'AR5-100']),
    sequentialRange: Object.freeze(['MOD-8077', 'MOD-8176']),
    moduleCount: 100,
    valuationBand: '$1B-$10B',
    title: 'SUITE-ARCH-1B-10B ($1B-$10B Mega-Infrastructure, Smart Cities, Airports, Dams & Digital Twin Grids)',
    track: 'NON_WEB3',
    regime: 'REGIME_A_4RAIL',
    retailUsdCents: '3999900',
    coinDiscountBps: '1000',
    coinPriceUsdCents: '3599910',
    recurringCloudBurnLabel: '$0.00/mo',
    driveVideoSkin: Object.freeze({
      fileName: 'PROVADIA_PART7_HA_E01_LIVE_WALKTHROUGH_4K_BT709.mp4',
      driveFileId: '1sVrWHZK6cpjfPlxI_VpByg2WLuKMD7zx',
      driveUrl: 'https://drive.google.com/file/d/1sVrWHZK6cpjfPlxI_VpByg2WLuKMD7zx/view',
      sizeLabel: '12.1 MB',
      resolution: '4K BT709 MP4',
    }),
  }),
]);

export const MEGA_BUNDLE = Object.freeze({
  bundleCode: 'SUITE-ARCH-500',
  code: 'SUITE-ARCH-500',
  title: 'SUITE-ARCH-500 All-5 Architecture, Structural, Bridge, TBM & Smart-City Mega-Infrastructure Bundle (#226-#230)',
  softwareIds: Object.freeze([226, 227, 228, 229, 230]),
  suiteCount: 5,
  moduleCount: 500,
  track: 'NON_WEB3',
  regime: 'REGIME_A_4RAIL',
  sumIndividualRetailUsdCents: '8999500',
  bundleRetailUsdCents: '7999900',
  retailUsdCents: '7999900',
  bundleSavingsUsdCents: '999600',
  coinDiscountBps: '1000',
  bundleCoinUsdCents: '7199910',
  coinPriceUsdCents: '7199910',
  recurringCloudBurnLabel: '$0.00/mo',
  credit: SOLE_PRODUCTION_CREDIT,
});

export const ENGINE_FAMILIES = Object.freeze([
  'CONTINUOUS_BEAM_BENDING_SHEAR',
  'CABLE_STAYED_CATENARY_BRIDGE',
  'ASCE7_SEISMIC_BASE_SHEAR',
  'RC_COLUMN_INTERACTION_PM',
  'TERZAGHI_TBM_TUNNEL_SETTLEMENT',
  'HARDY_CROSS_PIPE_NETWORK',
]);

const ENGINE_STANDARDS = Object.freeze({
  CONTINUOUS_BEAM_BENDING_SHEAR: [
    'AISC 360-22 Ch.F & L / IBC 2024 Table 1604.3 (L/360) / ISO 19650-2 BIM',
    'Eurocode 3 EN 1993-1-1 / Clapeyron Continuous Girder / ISO 19650 Federated BIM',
    'ACI 318-19 Sec.24.2 / AASHTO LRFD Continuous Deck Superstructure',
  ],
  CABLE_STAYED_CATENARY_BRIDGE: [
    'AASHTO LRFD Bridge Design 9th Ed. / PTI DC45.1-18 Cable-Stayed Recommendations',
    'Eurocode 3 EN 1993-1-11 Tension Cable Structures / Selberg Flutter Stability',
    'AREMA High-Speed Rail Bridge Manual / fib Bulletin 89 Cable Stays',
  ],
  ASCE7_SEISMIC_BASE_SHEAR: [
    'ASCE 7-22 Sec.12.8 Equivalent Lateral Force & Ch.27 Directional Wind Core',
    'Eurocode 8 EN 1998-1 Modal & Lateral Force Seismic Core / CTBUH Supertall Guide',
    'ASCE 7-22 Risk Category III-IV Lifeline Lateral Force & Overturning Envelope',
  ],
  RC_COLUMN_INTERACTION_PM: [
    'ACI 318-19 Sec.22.4 Axial-Flexural P-M Strain Compatibility & Whitney Block',
    'Eurocode 2 EN 1992-1-1 Sec.6.1 Biaxial/Uniaxial RC Compression Interaction',
    'AASHTO LRFD Sec.5.6.4 Reinforced Concrete Pier & Pylon P-M Envelope',
  ],
  TERZAGHI_TBM_TUNNEL_SETTLEMENT: [
    'Eurocode 7 EN 1997-1 Bearing Resistance & Peck (1969) / ITA-AITES TBM Settlement',
    'AASHTO LRFD Sec.10.6 Shallow/Mat Bearing & Mair-Taylor Subsurface TBM Trough',
    'FHWA-NHI-10-034 Road/Rail TBM Tunneling & Terzaghi-Vesic Foundation Safety',
  ],
  HARDY_CROSS_PIPE_NETWORK: [
    'AWWA M32 Computer Modeling of Water Distribution Systems / ISO 19650 Utility BIM',
    'ASCE MOP 60 Gravity & Pressurized Closed-Loop Hydraulic Network Equilibrium',
    'EN 805 Smart-City Pressurized Ring-Main Continuity & Hardy-Cross Loop Balance',
  ],
});

const ENGINE_INVARIANTS = Object.freeze({
  CONTINUOUS_BEAM_BENDING_SHEAR: 'sum(R_i) == totalLoad && rotationalEquilibriumResidual == 0 && L/360 deflection evaluated',
  CABLE_STAYED_CATENARY_BRIDGE: 'H == w*L^2/(8*sag) && T_max == sqrt(H^2 + (w*L/2)^2) && 2*V_pylon == w*L',
  ASCE7_SEISMIC_BASE_SHEAR: 'T_a == C_t*h_n^x && C_s_min <= C_s <= max(C_s_min, C_s_max) && sum(F_x) == V',
  RC_COLUMN_INTERACTION_PM: 'Whitney beta1 strain-compatibility && P_n(c_0) == 0 && DCR == demand / rayCapacity',
  TERZAGHI_TBM_TUNNEL_SETTLEMENT: 'FoS == q_u / q_applied && sqrt(2*pi)*i*S_max == V_L*pi*D^2/4',
  HARDY_CROSS_PIPE_NETWORK: 'max(|sum(h_f_loop)|) < 1e-9 m && max(|nodalContinuityResidual|) < 1e-11 m3/s',
});

// Suite-specific authentic AEC/Civil/Structural/Bridge/TBM/Smart-City engineering subjects per solver family
const SUITE_DOMAIN_CATALOG = Object.freeze({
  // #226 ($1M-$10M Residential, Custom Homes, Townhouses & Light Commercial BIM)
  226: {
    CONTINUOUS_BEAM_BENDING_SHEAR: [
      'Custom Residence Cantilevered Steel W-Flange Roof Girder',
      'Townhouse Row 3-Span Glulam Floor Joist & Acoustic Deck',
      'Boutique Retail Storefront Continuous Composite Header Beam',
      'Luxury Hillside Villa Panoramic Glass Mullion Transfer Beam',
      'Light Commercial Atrium Mezzanine Continuous I-Girder',
      'Passive-House Mass-Timber CLT 3-Bay Roof Purline System',
      'Multi-Family Duplex Podium Garage Ceiling Transfer Girder',
      'Courtyard Residence Corner-Free Steel Ridge Continuous Beam',
      'Timber-Steel Hybrid Custom Home Double-Height Loft Girder',
      'Suburban Medical Clinic Continuous Roof Equipment Support Beam',
      'Townhouse Rooftop Terrace Planted Green-Roof Continuous Joist',
      'Architectural Concrete-Encased Cellar Ceiling Continuous Beam',
      'Light Industrial Workshop Overhead Crane Runway 3-Span Girder',
      'Custom Coastal Residence Hurricane-Tie Continuous Eave Beam',
      'Net-Zero Residence Solar-Canopy Trellis Multi-Span Spine Beam',
      'Modular Townhouse BIM LOD-350 Prefab Chassis Continuous Stringer',
      'Neighborhood Bakery & Cafe Open-Plan Steel Floor Transfer Beam',
    ],
    CABLE_STAYED_CATENARY_BRIDGE: [
      'Private Estate Ravine Architectural Pedestrian Suspension Footbridge',
      'Residential Parkland Creek Cable-Stayed Timber-Deck Trail Bridge',
      'Light Commercial Courtyard Tensile Catenary Glass Canopy Spine',
      'Gated Community Canal Crossing Single-Mast Cable-Stayed Footbridge',
      'Custom Home Cliffside Viewing Deck Stayed Cantilever Walkway',
      'Boutique Winery Valley Catenary Steel-Rod Visitor Footbridge',
      'Townhouse Commons Bioswale Crossing Stayed Steel Arch-Cable Span',
      'Eco-Resort Treetop Catenary Suspension Canopy Boardwalk',
      'Suburban Bike-Trail Arterial Overpass Stayed Box-Girder Footbridge',
      'Architectural Amphitheater Membrane Roof Main Catenary Ridge Cable',
      'Marina Residential Boardwalk Swing-Span Cable-Stayed Approach',
      'Light Commercial Plaza Kinetic Sunshade Catenary Tension Array',
      'Custom Residence Suspended Staircase Twin-Catenary Stringer',
      'Golf & Nature Preserve Wetland Cable-Stayed Observation Crossing',
      'Neighborhood Transit Stop Stayed Glass Weather-Canopy Truss',
      'Artisan Studio Campus Courtyard Suspended Lighting & Roof Catenary',
      'Lakeside Boathouse Stayed Pier Ramp & Catenary Gangway',
    ],
    ASCE7_SEISMIC_BASE_SHEAR: [
      '3-Story Custom Hillside Residence ASCE 7-22 Special Shear-Wall Lateral Core',
      '4-Story Townhouse Block Wood-Over-Concrete Podium Seismic Base Shear',
      'Light Commercial Corner Retail 2-Story Moment-Frame ELF Lateral Analysis',
      'Coastal Custom Villa Wind & Seismic Dual-Hazard Lateral Braced Frame',
      '4-Story Boutique Apartment CLT Cross-Laminated Timber Seismic Wall Core',
      'Suburban Childcare & Early-Learning Center Risk-Cat-III Seismic Shear',
      'Custom Glass-Pavilion Residence Cantilever Column Seismic Drift & Base Shear',
      '3-Story Live-Work Loft Masonry Infill & Steel Braced-Frame ELF Solver',
      'Sloped-Lot Split-Level Residence Torsional Irregularity Base Shear Check',
      'Light Industrial Flex Warehouse Precast Tilt-Up Panel Seismic Base Shear',
      'Townhouse End-Unit Narrow Aspect-Ratio Hold-Down Overturning Solver',
      'Neighborhood Firehouse 2-Bay Essential Facility Risk-Cat-IV ELF Core',
      'Custom Adobe-Concrete Hybrid Residence High-Seismic SDC-D Base Shear',
      '3-Story Medical Dental Office Steel Special Concentric Braced Frame',
      'Boutique Hotel 4-Story Atrium Lateral Diaphragm & Shear-Wall Distribution',
      'BIM ISO-19650 Automated Residential Permit Seismic Force Takeoff',
      'Light Commercial Rooftop Penthouse Mass-Eccentricity ELF Distribution',
    ],
    RC_COLUMN_INTERACTION_PM: [
      'Townhouse Subterranean Parking Podium 400x400 Tied RC Column P-M Check',
      'Custom Villa Double-Height Portico Slender Circular Spiral RC Pier',
      'Light Commercial Ground-Floor Retail Corner 450x450 RC Pilaster',
      'Hillside Residence Walkout Basement Retaining-Frame RC Column Interaction',
      'Multi-Family 4-Story Elevator Shaft Boundary Element RC Column P-M',
      'Boutique Showroom Architectural Exposed Board-Formed RC Column',
      'Duplex Party-Wall Basement Transfer Stub Column Axial-Bending Check',
      'Coastal Residence Elevated Flood-Zone Stilted Spiral RC Pier Interaction',
      'Light Industrial Loading-Dock Canopy Impact-Resistant RC Column',
      'Custom Home Cantilever Pool-Deck Support Pier Biaxial P-M Envelope',
      'Townhouse Courtyard Loggia 350x500 Rectangular RC Column Solver',
      'Neighborhood Pharmacy Drive-Thru Portal Frame RC Column Interaction',
      'Suburban Office 3-Story Interior Flat-Plate Gravity & Drift RC Column',
      'Passive-House Thermal-Break Balcony Pier Precast RC Column P-M',
      'Wine-Cellar Vaulted Arch Abutment Compression Pier Interaction',
      'BIM LOD-400 Rebar Cage Clash-Verified Residential RC Column Capacity',
      'Light Commercial Solar Carport Monopole Pedestal RC Pier P-M Check',
    ],
    TERZAGHI_TBM_TUNNEL_SETTLEMENT: [
      'Custom Residence Continuous Strip Footing Terzaghi Bearing & Microtunnel Check',
      'Townhouse Mat-on-Grade Foundation Bearing & Street Sewer Micro-TBM Trough',
      'Hillside Villa Stepped Spread Footing Bearing Safety & Slope Utility Bore',
      'Light Commercial Retail Pad Square Footing FoS & Auger-Bore Settlement',
      'Coastal Home Sand-Over-Clay Shallow Footing Bearing & Conduit Trenchless Bore',
      'Multi-Family Basement Raft Bearing Capacity & Municipal Storm TBM Clearance',
      'Boutique Office Perimeter Wall Footing Terzaghi N_c-N_q-N_gamma Verification',
      'Subdivision Culvert Jacked-Pipe Bore Surface Settlement Trough Profile',
      'Custom Home Garage Grade-Beam Bearing & District Fiber Microtunnel Check',
      'Townhouse Party-Wall Combined Footing Eccentric Bearing & Utility Bore',
      'Light Industrial Slab Equipment Pad Bearing & Under-Road Pipe-Ramming Trough',
      'Historic Coach-House Underpinning Strip Footing Bearing & Sewer Relining',
      'Suburban Clinic Porte-Cochere Pier Footing FoS & Water-Main Micro-TBM',
      'Custom Courtyard Residence Expansive-Clay Overexcavated Footing Bearing',
      'Neighborhood Retail Trenchless Gas-Main Crossing Peck Gaussian Trough',
      'BIM Geotechnical Borehole-to-Footing Automated Terzaghi Bearing Verifier',
    ],
    HARDY_CROSS_PIPE_NETWORK: [
      '24-Home Gated Subdivision Closed-Loop Potable & Hydrant Water Main',
      'Townhouse Cluster Courtyard Domestic Booster & Fire-Loop Pipe Network',
      'Light Commercial Business Park 2-Loop Pressurized Hydrant Ring Main',
      'Custom Estate Irrigation, Cistern & Fire-Suppression Closed-Loop Grid',
      'Boutique Eco-Village Rainwater Harvesting & Greywater Distribution Loop',
      'Multi-Family Podium Building Dual-Riser Domestic Hot-Water Recirculation Loop',
      'Suburban Strip-Plaza Sprinkler Underground Supply Ring-Main Solver',
      'Hillside Residential Pressure-Zone PRV Closed-Loop Water Distribution',
      'Artisan Brewery & Taproom Process Water & Chilled-Glycol Loop Network',
      'Neighborhood Pocket-Park Geothermal Ground-Loop Header Balance Solver',
      'Townhouse HOA Radiant Snow-Melt Hydronic Closed-Loop Manifold Network',
      'Light Industrial Flex-Park Fire-Pump Suction & Yard-Hydrant Loop',
      'Coastal Community Desalination Micro-Grid 4-Node Distribution Loop',
      'Custom Home Geothermal Heat-Pump Slinky Header Loop Head-Loss Balance',
      'Neighborhood Schoolyard & Housing Shared Stormwater Detention Bypass Loop',
      'BIM MEP LOD-350 Residential Hydronic & Domestic Loop Continuity Solver',
    ],
  },

  // #227 ($10M-$100M Mid-Rise Commercial, Mixed-Use, Hospitals & Schools)
  227: {
    CONTINUOUS_BEAM_BENDING_SHEAR: [
      'Regional Hospital MRI Suite Vibration-Controlled 4-Span Composite Girder',
      'STEM High School Gymnasium Clear-Span Continuous Plate-Girder Roof Truss',
      '12-Story Mixed-Use Retail-to-Residential Podium Continuous Transfer Girder',
      'University Lecture Auditorium Step-Tiered Continuous Raker Steel Beam',
      'Biotech Lab Wet-Bench Floor L/360 Micro-Deflection Continuous Girder',
      'Municipal Civic Library Cantilever Reading-Hall 3-Span Continuous Beam',
      'Outpatient Surgical Center Cleanroom Ceiling Mechanical Plenum Girder',
      'Mid-Rise Structured Parking Garage Precast Double-Tee Continuous Ledger',
      'Performing Arts Conservatory Acoustic Floating-Slab Continuous Support Beam',
      '10-Story Mass-Timber Hybrid Office Glulam-Concrete Composite Continuous Beam',
      'Hotel Convention Ballroom Column-Free 3-Bay Post-Tensioned Transfer Beam',
      'K-12 Campus Cafeteria & Commons Long-Span Architecturally Exposed Girder',
      'Urban Supermarket Under-Housing Heavy Live-Load Continuous Waffle Girder',
      'Hospital Helipad Roof Deck Impact & Rotor-Load Continuous Grillages',
      'Data-Center Regional Edge Facility Heavy UPS Battery-Room Continuous Girder',
      'Mixed-Use Sky-Lobby Amenity Pool-Deck Continuous Reinforced Transfer Beam',
      'ISO-19650 Hospital Federated Structural-MEP Penetrated Girder Stress Check',
    ],
    CABLE_STAYED_CATENARY_BRIDGE: [
      'Medical Center Twin-Pavilion Inter-Hospital Enclosed Cable-Stayed Skybridge',
      'University Campus Arterial Highway Crossing Single-Pylon Stayed Pedestrian Bridge',
      'Mixed-Use Transit Plaza Stayed Steel-Glass Concourse Connector Span',
      'Regional Aquatic Center Natatorium Catenary Cable-Suspended Roof Deck',
      'Botanical Conservatory Mid-Span Stayed Biodome Catenary Arch Rib',
      'High-School Athletics Complex Riverfront Cable-Stayed Track Footbridge',
      'Corporate R&D Campus Ravine Twin-Mast Cable-Stayed Innovation Skywalk',
      'Civic Riverwalk Amphitheater Asymmetric Fan-Harp Stayed Stage Canopy',
      'Children Hospital Healing-Garden Elevated Catenary Suspension Walkway',
      'Mid-Rise Mixed-Use Atrium Suspended Meeting-Pod Catenary Cable Net',
      'Commuter Rail Station Over-Track Stayed Concourse & Escalator Bridge',
      'Science Museum Exoskeleton Catenary Tensile Atrium Roof System',
      'Urban Harborfront Commercial Promenade Cable-Stayed Bascule Approach',
      'University Student Union Galleria Tension-Rod Catenary Skylight Grid',
      'Regional Medical Helipad-to-Trauma-Tower Stayed Express Gurney Bridge',
      'Mixed-Use Retail Galleria 140m Cable-Stayed Pedestrian Promenade Span',
      'Performing Arts Outdoor Pavilion Acoustic Catenary Cable-Net Canopy',
    ],
    ASCE7_SEISMIC_BASE_SHEAR: [
      '8-Story Acute-Care Hospital Risk-Category-IV (Ie=1.50) ASCE 7-22 Dual Core',
      '14-Story Mixed-Use Residential-Over-Retail Concrete Shear-Wall ELF Analysis',
      '5-Story Public High School Risk-Category-III Special Moment Frame Seismic',
      '16-Story Mid-Rise Corporate Headquarters Buckling-Restrained Braced Core',
      '10-Story Life-Science Laboratory Eccentrically Braced Steel Seismic Core',
      '12-Story Urban Boutique Hotel Coupled RC Shear-Wall Overturning Solver',
      '7-Story Municipal Emergency Operations Center Essential Facility ELF Core',
      '9-Story University Dormitory Precast Rocking-Wall Seismic Force Distribution',
      '15-Story Mass-Timber Hybrid Commercial Tower Post-Tensioned CLT Core ELF',
      '6-Story Cancer Proton-Therapy Shielded Vault High-Mass Seismic Base Shear',
      '11-Story Mixed-Use Podium Setback Vertical Stiffness Irregularity ELF Check',
      '8-Story Precast Parking Structure Ramp-Diaphragm Seismic Shear Distribution',
      '13-Story Medical Office Tower Steel-Plate Composite Wall Seismic Core',
      '4-Story Regional Courthouse Monumental Stone-Clad Moment-Frame Seismic',
      '18-Story Residential Mid-Rise Coupled Core Wind-vs-Seismic Governing Check',
      '6-Story Pharmaceutical GMP Cleanroom Facility Low-Drift Seismic Base Shear',
      'ISO-19650 Mid-Rise BIM Level-by-Level Mass Takeoff & ASCE 7-22 ELF Verifier',
    ],
    RC_COLUMN_INTERACTION_PM: [
      '14-Story Mixed-Use Podium 750x750 High-Load Tied RC Column P-M Envelope',
      'Regional Hospital Trauma Wing 800mm Spiral-Confined Circular RC Column',
      'University Library Heavy Book-Stack Grid 700x700 C50 RC Column Interaction',
      '12-Story Commercial Office Perimeter Moment-Frame RC Column P-M Check',
      'Structured Parking Helix Ramp High-Shear-Moment 650x900 RC Blade Column',
      'Proton-Therapy Radiation Vault Thick-Wall Boundary Pier P-M Interaction',
      '16-Story Apartment Tower Ground-Lobby Double-Height Slender RC Column',
      'High-School Auditorium Proscenium Arch Support 600x800 RC Pier Capacity',
      'Biotech Facility Vibration-Isolated Basement Mat-to-Deck RC Column P-M',
      'Hotel Porte-Cochere Inclined Architectural V-Column Axial-Moment Check',
      'Mid-Rise Transfer Level Stub Mega-Pilaster 900x1200 C60 RC Interaction',
      'Hospital Central Utility Plant Chiller-Deck Heavy Gravity RC Column',
      '10-Story Timber-Concrete Hybrid Ground-Podium C55 RC Column Envelope',
      'Civic Museum Cantilever Gallery Counterweight Core Boundary RC Column',
      'Mixed-Use Underground 4-Level Basement High-Axial C65 RC Column DCR',
      'School Gymnasium Bleacher-Raker Support Pier ACI 318-19 P-M Verification',
      'BIM Rebar Congestion & Coupler Splice Zone Mid-Rise RC Column Capacity',
    ],
    TERZAGHI_TBM_TUNNEL_SETTLEMENT: [
      '8-Story Hospital Mat Foundation Terzaghi Bearing & Campus Utility TBM Trough',
      '14-Story Mixed-Use Basement Raft FoS & Adjacent Metro Feeder TBM Settlement',
      'University Science Building Footing Bearing & Steam-Tunnel EPB Bore Profile',
      'Public School Wing Strip/Pad Bearing & Municipal Interceptor Sewer TBM Check',
      '12-Story Hotel Mat-on-Stiff-Clay Bearing & Cross-Street Transit Bore Trough',
      'Parking Garage Heavy Column Caisson-Cap Bearing & Stormwater TBM Clearance',
      'Biotech Cleanroom Slab-on-Mat Settlement Limit & Nearby Micro-TBM Bore',
      'Civic Performing Arts Sub-Stage Pit Bearing & District Cooling Tunnel Trough',
      'Medical Office Building Stepped Raft Bearing & Pedestrian Underpass Bore',
      'Mid-Rise Retail Podium Under-Excavation Bearing & Fiber/Power Duct TBM',
      'Hospital MRI Wing Angular Distortion Check Above 6.2m Utility TBM Drive',
      '16-Story Apartment Tower Dewatered Sand Bearing & Collector Tunnel Peck Trough',
      'Campus Central Plant Equipment Mat Bearing & Chilled-Water Tunnel Settlement',
      'Historic School Facade Retention Footing FoS & Subway Extension TBM Trough',
      'Mixed-Use Transit-Oriented Development Podium Bearing Over Twin Metro Bores',
      'ISO-19650 Geotechnical Digital Borehole & Hospital TBM Protection Envelope',
    ],
    HARDY_CROSS_PIPE_NETWORK: [
      '600-Bed Regional Hospital Redundant Dual-Feed Fire & Domestic Water Loop',
      'University 18-Building District Chilled-Water Closed-Loop Hydronic Grid',
      'Mixed-Use 3-Tower Podium Pressurized Sprinkler & Standpipe Ring Network',
      'K-12 Educational Campus Loop Hydrant, Cafeteria & Lab Water Distribution',
      'Biotech Research Park Process RO-Water & Cooling-Tower Makeup Loop',
      'Hospital Medical-Gas Cooling & Emergency Cistern Bypass Pipe Network',
      'Mid-Rise Commercial District Heating Hot-Water Supply/Return Closed Loop',
      'Civic Center Plaza Fountain, Greywater & Fire-Main Integrated Pipe Loop',
      'Hotel & Convention Complex Booster-Pump Multi-Zone Domestic Loop Balance',
      'Regional Shopping Galleria Roof-Drain Siphonic & Perimeter Storm Ring Grid',
      'Life-Science Campus Neutralization & Industrial Drainage Pressurized Loop',
      'University Athletics Complex Turf-Subdrainage & Irrigation Booster Loop',
      'Outpatient Medical Park Redundant Backflow-Protected Municipal Ring Main',
      'Mixed-Use Underground Parking Foam-Deluge Fire-Protection Closed Loop',
      'Data-Center Regional Hub Dual-Path CRAH Chilled-Water Ring Topology',
      'BIM MEP Campus Utility Digital Twin Hardy-Cross Loop Residual Verifier',
    ],
  },

  // #228 ($100M-$500M Supertall Skyscrapers, Stadiums & Wind/Seismic Core)
  228: {
    CONTINUOUS_BEAM_BENDING_SHEAR: [
      '828m Supertall Sky-Lobby Level-96 Double-Deck Outrigger Belt-Truss Girder',
      '75,000-Seat National Stadium Cantilever Grandstand 4-Span Raker Box Girder',
      '520m Financial Tower Penthouse Tuned-Mass-Damper Support Grillages',
      '440m Diagrid Skyscraper Corner-Setback Mega-Transfer Continuous Box Beam',
      '65,000-Seat Retractable-Roof Arena Runway Track Continuous Heavy Rail Girder',
      '610m Supertall Observation Deck Glass-Floor Cantilever & Backspan Girder',
      '380m Twin-Tower Sky-Concourse 3-Span Continuous Composite Box Bridge Beam',
      'Olympic Velodrome Long-Span Laminated Timber-Steel Hybrid Ring Girder',
      '490m Mixed-Use Supertall Hotel-to-Office Conversion Level Transfer Girder',
      '80,000-Seat Football Stadium Broadcast-Catwalk & Lighting Ring Continuous Beam',
      '560m Buttressed-Core Skyscraper Mechanical Refuge-Floor Outrigger Chord',
      '340m High-Seismic Tower Viscous-Damper Outrigger Link Continuous Beam',
      'World-Cup Arena VIP Hospitality Tier Column-Free Post-Tensioned Box Girder',
      '680m Supertall Spire Base Transition Collar Continuous Ring-Beam Solver',
      '410m Coastal Skyscraper Helipad & BMU Crane Track Continuous Perimeter Girder',
      'Indoor Mega-Arena 180-Ton Centerhung Scoreboard Rigging Continuous Truss Beam',
      'CTBUH Supertall Differential Shortening Compensated Floor Continuous Girder',
    ],
    CABLE_STAYED_CATENARY_BRIDGE: [
      '80,000-Seat Olympic Stadium 290m Bicycle-Wheel Radial Cable-Net Roof',
      '70,000-Seat Football Arena Tensioned Catenary Membrane & Compression-Ring Roof',
      '540m Twin Supertall Sky-Bridge Level-78 Cable-Stayed Observation Link',
      'Retractable-Dome Stadium Twin-Arch Stayed Catenary Guide-Cable System',
      'World-Expo Grand Pavilion 360m Hyperbolic Paraboloid Catenary Cable Roof',
      'Supertall Atrium 220m Full-Height Tensioned Cable-Net Glass Facade Wall',
      'Aquatic Olympic Arena 240m Suspended Catenary Steel-Ribbon Roof Structure',
      'Waterfront Financial District Supertall-to-Transit 420m Stayed Skyway',
      'Tennis Grand-Slam Center-Court Radial Spoke-Wheel Stayed Retractable Roof',
      '620m Skyscraper Crown Spire Guyed-Stay & Catenary Stabilization Array',
      'Festival Mega-Amphitheater 310m Asymmetric Mast-Stayed Catenary Canopy',
      'Supertall Podium Winter-Garden 165m Point-Supported Catenary Glass Net',
      'Motorsport Grandstand 480m Multi-Pylon Cable-Stayed Continuous Canopy',
      'National Exhibition Hall 340m Column-Free Suspension-Truss Catenary Roof',
      '390m Harbor Tower Inclined-Pylon Stayed Pedestrian & Gondola Connector',
      'Ice-Hockey Mega-Arena Elliptical Catenary Tension-Cable Roof Grid',
      'Supertall Wind-Turbine Sky-Aperture Stayed Shroud Structural Cable Ring',
    ],
    ASCE7_SEISMIC_BASE_SHEAR: [
      '828m 162-Story Buttressed-Core Supertall ASCE 7-22 Seismic & Wind Core Benchmark',
      '632m Spiraling Aerodynamic Supertall Dual Core-Outrigger Wind/Seismic Solver',
      '541m Spire-Topped Financial Supertall Risk-Cat-III Coupled Core ELF Analysis',
      '452m Twin Skybridge-Linked Supertall Core + Perimeter Tube Seismic Base Shear',
      '78,000-Seat Bowl Stadium Asymmetric Roof Mass Risk-Cat-III Seismic Base Shear',
      '599m Mega-Diagrid Supertall Tapered Tube-in-Tube Lateral Overturning Solver',
      '484m Harbor Supertall Typhoon 68 m/s Wind vs SDC-D Seismic Governing Core',
      '395m High-Seismic Fault-Adjacent Supertall Base-Isolated + Core ELF Check',
      '720m Next-Gen Mile-Tier Concept Stepped Bundled-Tube ASCE 7-22 Lateral Core',
      '508m Bamboo-Stepped Supertall Tuned-Mass-Damper + Outrigger Core Base Shear',
      '360m Slender Pencil-Tower 1:18 Aspect-Ratio Vortex-Wind & Minimum Cs Check',
      '68,000-Seat Seismic-Zone-4 Domed Stadium Ring-Wall Lateral Force Distribution',
      '430m Twisted Diagrid Tower Torsional-Lateral Coupled Story Shear Profile',
      '530m Composite CFT Mega-Column + RC Shear-Wall Core Supertall ELF Solver',
      '350m Observation & Broadcast Tower Mast Whipping Top-Story Force Fx Check',
      '470m Coastal Supertall Performance-Based Minimum Cs_min Lower-Bound Audit',
      'ISO-19650 Supertall Digital Twin 162-Story Real-Time Wind/Seismic Core Monitor',
    ],
    RC_COLUMN_INTERACTION_PM: [
      '828m Supertall Base Level C85 1800x1800 High-Strength Mega-Column P-M Envelope',
      '600m Skyscraper Outrigger Engagement Zone C80 Composite RC Mega-Pier Check',
      '520m Financial Tower Substructure 1600mm Spiral-Confined C90 RC Super-Column',
      '80,000-Seat Stadium Raker-Frame Inclined 1400x2000 C65 RC Pier Interaction',
      '450m Supertall Buttress-Wing Nose Boundary Element C75 RC Column DCR',
      '580m Tower Sky-Lobby Setback Sloping Mega-Column Axial-Bending Transfer',
      '390m Slender Residential Pencil-Tower C90 High-Reinforcement Core Pier P-M',
      '70,000-Seat Retractable-Roof Corner Super-Pier 2200x2200 C70 RC Interaction',
      '500m Supertall Basement B6 Plunge-Column Composite C80 P-M Verification',
      '420m Diagrid Node Foundation Pedestal Biaxial High-Compression RC Pier',
      '640m Supertall Mid-Height Tier-2 1350x1350 C70 Tied Mega-Column Envelope',
      'Olympic Stadium Compression-Ring Support Buttress C60 RC Pier Interaction',
      '480m Coastal Tower Salt-Exposure High-Cover C75 Perimeter Mega-Column P-M',
      '365m Seismic SDC-D Tower Ductile Confined Boundary Pier ACI 318-19 Check',
      '550m Supertall Crown Mechanical-Deck Support Column Tension-Uplift P-M',
      '75,000-Seat Stadium Concourse Conical Spiral RC Column Interaction Diagram',
      'CTBUH High-Strength C95 Silica-Fume Concrete Whitney beta1=0.65 Mega-Column',
    ],
    TERZAGHI_TBM_TUNNEL_SETTLEMENT: [
      '828m Supertall 3.7m-Thick Piled-Raft Mat Equivalent Bearing & Metro TBM Trough',
      '75,000-Seat Stadium Bowl Ring-Foundation Bearing & Direct Subway TBM-04 Station Bore',
      '540m Supertall Deep Caisson-Mat Bearing & Cross-Lot Express Rail TBM Clearance',
      '620m Waterfront Skyscraper Limestone-Socketed Mat FoS & Harbor Utility TBM',
      '460m Financial Tower 6-Level Deep Excavation Bearing & Twin Metro EPB Bores',
      '80,000-Seat Arena VIP Concourse Footing FoS & Pedestrian Underpass TBM Trough',
      '510m Supertall Outrigger Wing Differential Settlement Above 10.2m Rail TBM',
      '390m Slender Tower High-Overturning Toe Bearing & Deep Sewer Interceptor Bore',
      '68,000-Seat Retractable-Roof Thrust-Block Bearing & Storm Outfall TBM Trough',
      '490m Mixed-Use Supertall Podium Raft Bearing & Airport Express HSR TBM Bore',
      '430m Coastal Skyscraper Reclamation-Sand Densified Mat FoS & District Cooling TBM',
      '580m Supertall Secant-Pile Wall Toe Bearing & Subterranean Concourse Bore',
      'Olympic Park Stadium Boulevard Shallow Arch Bearing & Twin LRT TBM Settlement',
      '370m Broadcast Spire Anchor-Block Bearing & High-Voltage Cable Tunnel TBM',
      '525m Supertall Elevator-Pit Deep Sump Bearing & Deep Rock TBM Crown Check',
      'CTBUH Supertall Foundation-Tunnel Interaction Peck Gaussian Angular Distortion',
    ],
    HARDY_CROSS_PIPE_NETWORK: [
      '828m Supertall 5-Zone Intermediate Break-Tank Fire-Standpipe Closed-Loop Grid',
      '75,000-Seat Stadium Halftime Peak-Demand Domestic & Washdown Ring Main',
      '600m Skyscraper High-Pressure Chilled-Water Heat-Exchanger Primary/Secondary Loop',
      '80,000-Seat Arena Roof Siphonic Monsoon Stormwater Collection Ring Network',
      '520m Financial Supertall Redundant Dual-Riser Wet-Standpipe Loop Equilibrium',
      '460m Mixed-Use Tower Hotel/Office/Retail Tri-Zone Booster Domestic Water Loop',
      '70,000-Seat Stadium Under-Pitch Hydronic Turf-Heating & Drainage Closed Loop',
      '580m Skyscraper Sky-Lobby Cooling-Tower Condenser-Water Closed-Loop Balance',
      'Olympic Precinct 4-Venue Shared Fire-Pump & Hydrant High-Capacity Ring Main',
      '440m Supertall Greywater-Reclaim & Condensate-Recovery Vertical Loop Network',
      '65,000-Seat Domed Arena Deluge & Concourse Sprinkler Redundant Ring Grid',
      '505m Supertall Data-Trading Floors Dual-Feed Liquid-Cooling Closed Loop',
      '390m Luxury Supertall Sky-Pool & Spa High-Head Filtration Recirculation Loop',
      '640m Mega-Tower Refuge-Floor Emergency Potable Reserve Pressurized Ring',
      'Stadium District Central Chiller Plant 6-Pipe District Cooling Loop Solver',
      'ISO-19650 Supertall MEP Digital Twin Multi-Zone Standpipe Hardy-Cross Audit',
    ],
  },

  // #229 ($500M-$1B Long-Span Bridges, High-Speed Railways & TBM Deep Tunnels)
  229: {
    CONTINUOUS_BEAM_BENDING_SHEAR: [
      '350 km/h High-Speed Rail 4x48m Continuous Prestressed Concrete Box-Girder Viaduct',
      'Long-Span Bridge Approach 5-Span Continuous Steel-Concrete Composite Orthotropic Deck',
      'HSR Valley Crossing 64m-96m-64m Balanced-Cantilever Continuous Box-Girder Span',
      'Double-Deck Road-Rail Continuous Warren-Truss Approach Superstructure Beam',
      'High-Speed Railway Turnout Zone Low-Deflection Continuous Slab-Track Viaduct',
      'Estuary Crossing 5x70m Incremental-Launched Continuous Steel Box Girder',
      'Mountain Gorge HSR Continuous Haunched Prestressed Viaduct Thermal & Train Load',
      'Urban Elevated HSR Noise-Barrier Integrated Continuous U-Girder 4-Span Deck',
      'Cable-Stayed Bridge Backspan Anchor-Pier Continuous Stiffening Box Girder',
      'Heavy-Haul & HSR Dual-Corridor 3-Span Continuous Network-Arch Tie Girder',
      'TBM Tunnel Portal Cut-and-Cover Roof Slab 3-Bay Continuous Overburden Beam',
      'High-Speed Rail Station Elevated Throat 4-Track Continuous Post-Tensioned Deck',
      'Coastal Viaduct Typhoon-Resistant Continuous Aerodynamic Twin-Box Girder',
      'Fault-Zone HSR Continuous Isolation-Bearing Viaduct Girder Shear & Bending',
      'River Navigation Channel 85m-130m-85m Continuous Haunched Box-Girder Bridge',
      'Subterranean HSR Cavern Crossover Mezzanine Heavy Continuous Transfer Girder',
      'AASHTO / Eurocode LM71 High-Speed Train Dynamic Factor Continuous Viaduct Check',
    ],
    CABLE_STAYED_CATENARY_BRIDGE: [
      '1,420m Main-Span Dual-Pylon Cable-Stayed Highway & Rail Corridor Bridge Benchmark',
      '1,680m Deep-Estuary Twin-Box Aerodynamic Suspension Catenary Main Crossing',
      '1,150m High-Speed Railway 300 km/h Stiffened Cable-Stayed River Crossing',
      '1,850m Strait Suspension Bridge Main Parabolic/Catenary Cable & Saddle Solver',
      '920m Asymmetric A-Frame Pylon Fan-Harp Cable-Stayed Harbor Channel Bridge',
      '1,340m Double-Deck 8-Lane + Dual-HSR Truss-Stiffened Cable-Stayed Span',
      '780m Three-Pylon Multi-Span Cable-Stayed Delta Viaduct Main Cable System',
      '1,560m Typhoon-Corridor Slotted-Box Deck Suspension Bridge Flutter & Tension',
      '1,080m Inverted-Y Concrete Pylon 28-Pair Stay-Cable Force Balance Solver',
      '1,250m Canyon High-Clearance Steel-Pylon Cable-Stayed Arch-Hybrid Crossing',
      '1,920m Ultra-Long-Span Catenary Parallel-Wire Strand Main Cable Area Solver',
      '840m Curved-Alignment Cable-Stayed Metropolitan River Crossing Stay Array',
      '1,480m Hybrid Cable-Stayed / Suspension Main-Span Catenary Transition Solver',
      '960m Extradosed Low-Pylon Prestressed HSR Long-Span River Viaduct Stay Check',
      '1,620m Offshore Wind-Exposed Suspension Bridge Selberg Flutter Margin Verifier',
      '1,190m Diamond-Pylon Semi-Fan 24-Pair Cable-Stayed Deck Live-Load Deflection',
      '1,420m Reference Span Stay-Cable Replacement & Saddle Friction Equilibrium',
    ],
    ASCE7_SEISMIC_BASE_SHEAR: [
      '315m Tall Cable-Stayed Bridge A-Frame Concrete Pylon Seismic & Wind Base Shear',
      '265m Suspension Bridge Marine Tower Risk-Cat-IV Lifeline Seismic ELF Core',
      '95m Tall High-Speed Rail Canyon Viaduct Hollow Pier Seismic Overturning Check',
      '340m Supertall Bridge Inverted-Y Pylon Transverse & Longitudinal Base Shear',
      'HSR Terminal Concourse 85m Iconic Arch-Canopy Lifeline Seismic Lateral Force',
      '220m Double-Deck Bridge Steel-Concrete Composite Tower Seismic Distribution',
      '140m Deep-Gorge HSR Balanced-Cantilever Pier SDC-D Equivalent Lateral Force',
      'TBM Ventilation & Emergency Egress Headhouse 75m Shaft Tower Seismic Core',
      '290m Estuary Bridge Diamond Pylon 65 m/s Marine Hurricane Wind vs Seismic Check',
      '115m Coastal HSR Viaduct Pier Tsunami-Debris + Seismic Base Shear Envelope',
      '185m Three-Tower Cable-Stayed Central Rigid Pylon Seismic Force Conservation',
      '245m Suspension Bridge Gravity-Anchorage Headhouse Monolith Seismic Shear',
      'HSR Rolling-Stock Maintenance Mega-Depot Long-Span Portal Frame Seismic Check',
      '160m Extradosed HSR Bridge Pier-Table Monolithic Joint Seismic Overturning',
      '275m Strait Crossing Steel Cellular Pylon Long-Period Cs_min Lower-Bound Check',
      '88m Elevated HSR Interchange Multi-Tier Pier Bent Seismic Story Shear Profile',
      'AASHTO / ASCE 7 Lifeline Corridor Bridge Tower Seismic Force Audit',
    ],
    RC_COLUMN_INTERACTION_PM: [
      '1,420m Cable-Stayed Bridge Pylon Base 2400x2400 C75 Hollow-Core Section P-M',
      'High-Speed Rail Viaduct 1800x2200 C60 Ductile Pier Column Axial-Moment Check',
      'Suspension Bridge Tower Leg C70 High-Axial Compression + Wind Moment DCR',
      'Deep-Valley HSR 90m Tall Pier Base 2600mm Spiral-Confined Circular RC Section',
      'TBM-04 Subterranean Station Cavern Central Concourse 1200x1200 C65 RC Column',
      'Double-Deck Road-Rail Bridge Portal Cross-Beam Junction RC Pier Interaction',
      'Balanced-Cantilever Viaduct Twin-Blade Flexible Pier C60 RC P-M Envelope',
      'Cut-and-Cover HSR Tunnel Box Center Dividing Wall-Pier Axial-Bending Check',
      'Marine Bridge Pier Splash-Zone Stainless-Clad Rebar C70 RC Column Capacity',
      'HSR Elevated Station Platform Heavy Train-Braking Eccentric RC Pier DCR',
      'Arch-Bridge Skewback Thrust Pedestal Reinforced Concrete P-M Verification',
      'Cable-Stayed Anchor Pier Uplift-to-Compression Reversing Load P-M Envelope',
      'TBM Launch-Shaft Thrust-Reaction Frame Heavy Reinforced Concrete Pilaster',
      'Coastal Viaduct Barge-Impact Hardened 2000x2000 C65 Pier Column Interaction',
      'Mountain HSR Avalanche-Gallery Roof Support C55 RC Column P-M Solver',
      'Extradosed Bridge Saddle-Zone High-Prestress C75 Pylon Head P-M Capacity',
      'Eurocode 2 / ACI 318 Bridge Pier Biaxial Compression-Flexure Safety Verifier',
    ],
    TERZAGHI_TBM_TUNNEL_SETTLEMENT: [
      'TBM-04 9.8m EPB High-Speed Railway Deep Tunnel (z0=28.5m) Peck Settlement Benchmark',
      '12.4m Twin-Track HSR Slurry TBM Under-River Drive Crown & Surface Trough',
      '1,420m Bridge Anchorage Gravity Block Terzaghi Bearing & Approach TBM Portal',
      '14.2m Double-Deck Road-Rail Mega-TBM Urban Under-Building Settlement Profile',
      'TBM-04 Cross-Passage Freeze-Zone 38m Deep Subsurface Crown Settlement Check',
      '8.8m Twin-Bore HSR Metro-Interchange TBM Drive Under Historic Masonry District',
      'HSR Viaduct Abutment Embankment Terzaghi FoS & Shallow Portal TBM Breakout',
      '11.6m Hard-Rock/Mixed-Face TBM Fault-Zone Volume-Loss 1.1% Settlement Trough',
      'Subsea Estuary 10.8m Pressurized Slurry TBM Overburden & Seabed Trough Solver',
      'Bridge Pylon Dredged Caisson-Base Terzaghi Ultimate Bearing & Scour Safety',
      'TBM-04 45m-Deep Limestone-Clay Interface Subterranean HSR Crown Stability',
      '9.4m High-Speed Rail Airport-Link TBM Under Active Runway Settlement Limit',
      'Cut-and-Cover Reception Shaft Mat Bearing & TBM Breakthrough Trough Control',
      '13.1m High-Overburden 62m Deep Alpine Base-Tunnel Access Bore Peck Trough',
      'HSR Slab-Track Differential Settlement Tolerance Over Twin Utility TBM Crossings',
      'ITA-AITES TBM-04 Volume-Loss Conservation Integral & Terzaghi Bearing Verifier',
    ],
    HARDY_CROSS_PIPE_NETWORK: [
      '28 km Deep HSR TBM-04 Twin-Tunnel Cross-Passage Fire-Main Pressurized Ring',
      'Subterranean Railway Tunnel Multi-Sump Dewatering & Discharge Closed-Loop Grid',
      '1,420m Cable-Stayed Bridge Deck Drainage & Fire-Suppression Dry/Wet Loop',
      'TBM Slurry-Shield Bentonite Feed & Return Closed-Circuit Hydraulic Loop',
      'High-Speed Rail Underground Mega-Station Chilled-Water & Smoke-Deluge Loop',
      'Alpine Deep Tunnel Geothermal Drainage Cooling & Potable Service Pipe Loop',
      'Bridge Marine Pylon Caisson Jetting & Ballast-Trimming Closed-Loop Manifold',
      'HSR Rolling-Stock Wash, Depot Hydrant & Trackside Fire-Loop Network',
      'TBM-04 Cutterhead Foam/Polymer Conditioning & Cooling-Water Closed Loop',
      'Under-Harbor Tunnel Mid-Channel Booster Pump Fire-Standpipe Ring Topology',
      'Viaduct De-Icing Glycol-Brine Heated Deck Recirculation Closed-Loop Grid',
      'HSR Corridor Traction-Substation Transformer Deluge & Cooling Water Loop',
      'TBM Segmental Precast Factory Steam-Curing & Process-Water Ring Network',
      'Tunnel Portal Stormwater Attenuation & Oil-Interceptor Pumped Bypass Loop',
      'Long-Span Bridge Pylon Aviation-Beacon & Structural-Cooling Fluid Loop',
      'EN-805 / NFPA-130 Rail Tunnel Emergency Hydrant Hardy-Cross Loop Residual Audit',
    ],
  },

  // #230 ($1B-$10B Mega-Infrastructure, Smart Cities, Airports, Dams & Digital Twin Grids)
  230: {
    CONTINUOUS_BEAM_BENDING_SHEAR: [
      'International Mega-Airport 6-Bay Concourse Continuous Diagrid Roof Box Girder',
      'Hydroelectric Gravity-Arch Dam Crest Spillway 5-Span Continuous Tainter-Gate Bridge',
      'Smart-City Multi-Modal Central Hub Triple-Deck Continuous Transfer Super-Girder',
      'Container Mega-Port Automated Ship-to-Shore Crane Runway 6-Span Continuous Girder',
      'Offshore Floating Airport Runway Pontoon Module Continuous Hydroelastic Girder',
      'Gigawatt Pumped-Storage Powerhouse Cavern 500-Ton Rotor-Crane Continuous Beam',
      'Intercontinental Strait Crossing Multi-Span Approach Continuous Twin-Box Viaduct',
      'Smart-City Elevated Autonomous-Transit Guideway 4-Span Continuous Spine Girder',
      'Desalination & Clean-Energy Industrial Island Heavy Pipe-Rack Continuous Truss Beam',
      'International Spaceport Vehicle-Assembly Bay Overhead Bridge-Crane Continuous Girder',
      'Airport A380/WB-Aircraft Taxiway Over-Highway Bridge Heavy Continuous Box Deck',
      'Flood-Surge Storm-Barrier Sector-Gate Sill & Maintenance Bridge Continuous Girder',
      'Smart-City Underground Logistics Artery Roof-Deck Continuous Composite Girder',
      'Semiconductor Giga-Fab Cleanroom Sub-Fab Waffle-Truss Continuous Zero-Drift Beam',
      'High-Capacity LNG Marine Terminal Trestle 5-Span Continuous Cryogenic Pipe Girder',
      'National Grid HVDC Converter-Hall Heavy Transformer Skid Continuous Floor Beam',
      'ISO-19650 National Digital-Twin Infrastructure Bridge-Deck Health Continuous Solver',
    ],
    CABLE_STAYED_CATENARY_BRIDGE: [
      '2,200m Intercontinental Strait Ultra-Long-Span Twin-Cable Suspension Crossing',
      '1,980m Smart-City Bay Crossing Double-Deck 10-Lane + Metro Cable-Stayed Mega-Bridge',
      'International Airport Terminal-5 420m Catenary Cable-Suspended Wing Roof',
      '1,750m Deep-Water Fjord Floating-Pylon Hybrid Cable-Stayed Catenary Crossing',
      'Hydroelectric Canyon 1,280m Heavy-Construction & Highway Suspension Access Span',
      '2,050m Archipelago Link Three-Main-Span Multi-Pylon Cable-Stayed Mega-Corridor',
      'Smart-City Zero-Carbon Aerial Gondola 1,600m Harbor Catenary Track-Rope Span',
      'World-Hub Airport Automated-People-Mover 890m Stayed Runway-Overpass Bridge',
      '1,840m Typhoon-Hardened Twin-Wing Box-Deck Suspension Bridge Flutter Benchmark',
      'Clean-Energy Solar-Canopy Canal 640m Catenary Suspension Photovoltaic Array',
      '1,520m Port Entrance High-Air-Draft 75m-Clearance Cable-Stayed Megaship Span',
      'Smart-City Botanical Biosphere 480m Geodesic Catenary Cable-Net Mega-Dome',
      '2,350m Next-Gen Carbon-Composite Hybrid Catenary Main-Cable Feasibility Solver',
      'International Expo Central Plaza 520m Radial Cable-Stayed Sun-Shield Canopy',
      '1,660m Cross-Border Freight & HSR Twin-Pylon Fan-Stay Equilibrium Solver',
      'Offshore Energy-Island Causeway 1,380m Cable-Stayed Navigation Main Span',
      'Digital-Twin Smart-Bridge Real-Time Stay-Cable Tension & Flutter Margin Engine',
    ],
    ASCE7_SEISMIC_BASE_SHEAR: [
      '135m Airport Air-Traffic Control Tower Risk-Cat-IV Lifeline ASCE 7-22 Seismic Core',
      '285m Hydroelectric Concrete Arch-Gravity Dam Monolith Equivalent Seismic Shear',
      '780m Smart-City Central Landmark Mixed-Use Mega-Tower Wind & Seismic Core',
      'International Airport 1.4-km Satellite Terminal Lifeline Seismic Base-Shear Audit',
      'Semiconductor Giga-Fab Risk-Cat-III Ultra-Stiff Shear-Wall Seismic Core Solver',
      'Clean-Energy Pumped-Storage Intake-Tower 145m Reservoir-Submerged Seismic Check',
      'Smart-City Regional Emergency Command & Grid-Control Tower Risk-Cat-IV ELF Core',
      'LNG Receiving Terminal Full-Containment Outer Concrete Tank Seismic Base Shear',
      '380m Intercontinental Suspension Bridge Marine Mega-Pylon Lifeline Seismic ELF',
      'Automated Container Port 110m High-Bay Smart-Warehouse Rack-Structure Seismic',
      '650m Eco-City Vertical-Farm & Residential Buttressed Supertall Wind/Seismic Core',
      'Coastal Storm-Surge Barrier Control-Pylon Hurricane Wind + Seismic Base Shear',
      'National Synchrotron & Quantum Research Ring Shielded Hall Low-Drift ELF Check',
      '520m Smart-City Twin-Spire Headquarters Coupled Sky-Bridge Seismic Distribution',
      'International High-Speed-Rail + Air Mega-Hub Concourse Roof Seismic Base Shear',
      'Desalination Mega-Plant Coastal Intake & R.O. Hall Lifeline Seismic Lateral Core',
      'City-Scale Digital-Twin 500-Asset Portfolio ASCE 7-22 Regional Seismic Benchmark',
    ],
    RC_COLUMN_INTERACTION_PM: [
      'Hydroelectric Dam Spillway Pier 3200x4000 C65 Mass-Reinforced Concrete P-M',
      'International Airport Mega-Terminal Tree-Column Base 2000mm C75 Spiral RC Pier',
      '780m Smart-City Landmark Tower Base 2200x2200 C90 Mega-Column P-M Envelope',
      'Intercontinental Bridge Marine Tower Leg 3000x3000 C80 Hollow RC Section DCR',
      'Storm-Surge Barrier Sector-Gate Thrust Monolith Reinforced Concrete Pier P-M',
      'Semiconductor Giga-Fab Sub-Fab 1400x1400 C70 Zero-Vibration RC Column Check',
      'Underground Pumped-Storage Cavern Crane-Column 1500x1800 C65 RC Interaction',
      'LNG Cryogenic Tank Elevated Pile-Cap Pedestal 1300mm Spiral C75 RC Pier P-M',
      'Smart-City Multi-Level Subterranean Interchange 1800x1800 C80 Mega-Column',
      'Container Mega-Port Quay-Wall Crane-Rail Deep Cap-Pier C70 RC Interaction',
      'Airport Control-Tower Shaft Base Confined Core-Wall Pier Axial-Moment Check',
      'Offshore Energy-Hub Caisson Superstructure Pedestal C80 Marine RC Column DCR',
      'High-Capacity Desalination Brine-Outfall Pump-Station Wet-Well Pier P-M',
      'National Grid Underground Substation Blast-Hardened 1600x1600 C75 RC Column',
      '650m Vertical-City Sky-Park Transfer Mega-Pier 2400x2400 C85 RC Interaction',
      'Spaceport Launch-Pad Flame-Trench Deflector Support C80 RC Mega-Column P-M',
      'Digital-Twin Infrastructure Lifecycle Corrosion-Adjusted RC Pier P-M Verifier',
    ],
    TERZAGHI_TBM_TUNNEL_SETTLEMENT: [
      '15.4m Smart-City Dual-Deck Autonomous-Transit & Utility Mega-TBM Peck Trough',
      'Concrete Gravity Dam Heel-Toe Foundation Terzaghi Rock/Alluvium Bearing & Grout Gallery',
      'International Airport Reclaimed-Island Runway Mat Bearing & Cross-Field Baggage TBM',
      '14.8m Cross-Harbor 42m-Deep Subsea Immersed/TBM Hybrid Transit Bore Settlement',
      'Smart-City 35m-Deep District-Energy, Water & HVDC Common-Utility TBM-04 Trough',
      'Intercontinental Bridge Offshore Caisson-Foundation Terzaghi Ultimate Bearing FoS',
      '13.6m Airport Automated-People-Mover TBM Under Concourse Apron Settlement Check',
      'Pumped-Storage Hydro 11.2m High-Pressure Headrace TBM Deep Overburden Trough',
      'Container Mega-Port Reclamation Quay-Wall Strip Bearing & Freight-Rail TBM Bore',
      'Semiconductor Giga-Fab Mat Bearing & Micro-Settlement Isolation From Nearby TBM',
      '16.0m Stormwater Deep-Tunnel Storage-and-Conveyance (TARP-Class) TBM Peck Trough',
      'Coastal Flood-Barrier Sill Mat Foundation Terzaghi Bearing Under Surge Eccentricity',
      'LNG Terminal Full-Containment Ring-Mat Bearing & Subsea Pipeline Shore-Approach Bore',
      '780m Smart-City Mega-Tower Piled-Raft Equivalent Bearing & Triple-Line Metro TBM',
      'Desalination Sub-Seabed 8.5m Intake/Outfall TBM Drive Seabed Settlement Profile',
      'Smart-City Geotechnical Digital-Twin Real-Time InSAR vs Peck TBM Volume-Loss Audit',
    ],
    HARDY_CROSS_PIPE_NETWORK: [
      'Smart-City 2.5-Million-Citizen Primary Trunk Water Transmission 1200mm Ring Grid',
      'International Mega-Airport Perimeter Aviation-Hydrant & ARFF Fire-Main Closed Loop',
      'City-Scale District Cooling & Waste-Heat Recovery 4,200 L/s Closed-Loop Network',
      'Seawater Desalination Mega-Plant High-Pressure R.O. Header & City Blending Loop',
      'Container Mega-Port Automated Terminal Fire-Monitor & Shore-Cooling Ring Main',
      'Semiconductor Giga-Fab Ultra-Pure-Water (UPW) & Process Cooling Closed-Loop Grid',
      'Smart-City Reclaimed Purple-Pipe Non-Potable Irrigation & Industrial Ring Network',
      'Hydroelectric Dam Penstock Manifold, Cooling-Water & Spillway-Dewatering Loop',
      'Multi-District Pumped Stormwater Deep-Tunnel Dewatering & Treatment Ring Main',
      'Eco-City Hydrogen-Electrolyzer Industrial Park Cooling & Demin-Water Loop Balance',
      'Airport De-Icing Fluid Recovery & Snow-Melter Hydronic Apron Closed-Loop Grid',
      'National Grid HVDC Converter-Station Redundant Deionized-Water Cooling Loop',
      'Smart-City Dual-Reservoir High/Low Pressure-Zone Interconnected Trunk Loop',
      'Coastal Industrial Zone Seawater Process-Cooling Once-Through/Recirculating Loop',
      'Spaceport Launch-Pad Acoustic Water-Deluge High-Flow Ring-Manifold Equilibrium',
      'Digital-Twin Smart-Water SCADA Leak-Free Nodal Continuity & Hardy-Cross Engine',
    ],
  },
});

/**
 * Generates deterministic, scale-accurate engineering defaultInput parameters
 * tailored to each suite (#226..#230) and slot (1..100).
 */
function buildModuleDefaultInput(softwareId, slot, engineFamily) {
  const tierIdx = softwareId - 226; // 0..4
  const subIdx = Math.floor((slot - 1) / 6); // 0..16

  switch (engineFamily) {
    case 'CONTINUOUS_BEAM_BENDING_SHEAR': {
      // Scale from 5.5m residential girders (#226) up to 48m HSR/airport mega-girders (#229/#230)
      const baseSpanM = [5.5, 9.5, 18.0, 42.0, 36.0][tierIdx] + (subIdx % 7) * (0.6 + tierIdx * 0.8);
      const centerRatio = 1.15 + (subIdx % 4) * 0.05;
      const baseLoadKnPerM = [18.0, 38.0, 95.0, 165.0, 185.0][tierIdx] + subIdx * (1.8 + tierIdx * 4.5);
      const inertiaCm4 = [18500, 92000, 860000, 14500000, 11800000][tierIdx] * (1 + subIdx * 0.06);
      const modulusCm3 = [1150, 4100, 22500, 165000, 148000][tierIdx] * (1 + subIdx * 0.05);
      const midspanPointKn = subIdx % 3 === 0 ? Math.round((15 + tierIdx * 60 + subIdx * 5) * 10) / 10 : 0;
      return Object.freeze({
        spanLengthsM: Object.freeze([
          Math.round(baseSpanM * 100) / 100,
          Math.round(baseSpanM * centerRatio * 100) / 100,
          Math.round(baseSpanM * 100) / 100,
        ]),
        spanLoadsKnPerM: Object.freeze([
          Math.round(baseLoadKnPerM * 100) / 100,
          Math.round(baseLoadKnPerM * 1.12 * 100) / 100,
          Math.round(baseLoadKnPerM * 100) / 100,
        ]),
        midspanPointLoadsKn: Object.freeze([0, midspanPointKn, 0]),
        youngsModulusGpa: tierIdx === 3 ? 38.0 : 200.0, // Prestressed concrete HSR box vs structural steel
        momentOfInertiaCm4: Math.round(inertiaCm4),
        sectionModulusCm3: Math.round(modulusCm3),
        yieldStrengthMpa: 345 + (tierIdx >= 2 ? 55 : 0),
        deflectionLimitDivisor: 360,
      });
    }

    case 'CABLE_STAYED_CATENARY_BRIDGE': {
      // Scale from 42m residential footbridge (#226) -> 1420m benchmark (#229) -> 2200m strait crossing (#230)
      const isBenchmark1420 = softwareId === 229 && subIdx === 0;
      const spanM = isBenchmark1420
        ? 1420
        : [42, 135, 310, 980 + subIdx * 55, 1350 + subIdx * 60][tierIdx] + (tierIdx < 3 ? subIdx * (4 + tierIdx * 8) : 0);
      const sagM = Math.round((spanM / (9.5 + (subIdx % 4) * 0.25)) * 100) / 100;
      const deadKnPerM = [14, 48, 110, 215 + subIdx * 6, 265 + subIdx * 8][tierIdx];
      const liveKnPerM = [8, 22, 42, 85 + subIdx * 2, 105 + subIdx * 3][tierIdx];
      return Object.freeze({
        spanM,
        sagM: isBenchmark1420 ? 142 : sagM,
        deadLoadKnPerM: isBenchmark1420 ? 215 : deadKnPerM,
        liveLoadKnPerM: isBenchmark1420 ? 85 : liveKnPerM,
        stayCablePairsPerPylon: [8, 12, 18, 24, 28][tierIdx],
        pylonHeightAboveDeckM: isBenchmark1420 ? 215 : Math.round(spanM * 0.152 * 10) / 10,
        designWindSpeedMps: [42, 48, 56, 62, 66][tierIdx],
      });
    }

    case 'ASCE7_SEISMIC_BASE_SHEAR': {
      // Scale from 11m 3-story residential (#226) -> 828m supertall benchmark (#228 slot 3) -> mega-towers/lifelines
      const isBenchmark828 = softwareId === 228 && subIdx === 0;
      const heightM = isBenchmark828
        ? 828
        : [10.5 + subIdx * 0.7, 36 + subIdx * 2.8, 340 + subIdx * 28, 110 + subIdx * 14, 135 + subIdx * 34][tierIdx];
      const stories = isBenchmark828
        ? 162
        : Math.max(2, Math.round(heightM / [3.4, 3.9, 4.8, 6.0, 4.9][tierIdx]));
      const weightKn = isBenchmark828
        ? 4850000
        : Math.round([4200 + subIdx * 450, 95000 + subIdx * 11000, 1850000 + subIdx * 195000, 620000 + subIdx * 55000, 1450000 + subIdx * 210000][tierIdx]);
      const ie = (tierIdx === 1 && subIdx % 2 === 0) || tierIdx >= 3 ? 1.50 : (tierIdx >= 2 ? 1.25 : 1.0);
      return Object.freeze({
        heightM: Math.round(heightM * 100) / 100,
        numStories: stories,
        seismicWeightKn: weightKn,
        sds: Math.round((0.55 + (subIdx % 5) * 0.08) * 100) / 100,
        sd1: Math.round((0.30 + (subIdx % 5) * 0.05) * 100) / 100,
        responseModificationR: [5.5, 6.5, 6.0, 4.5, 5.5][tierIdx],
        importanceFactorIe: isBenchmark828 ? 1.25 : ie,
        ct: 0.0488,
        xExp: 0.75,
      });
    }

    case 'RC_COLUMN_INTERACTION_PM': {
      // Scale from 400x400mm C35 residential column (#226) up to 2400x2400mm C85 mega-pier (#228/#229/#230)
      const bMm = [380 + (subIdx % 4) * 30, 680 + (subIdx % 5) * 40, 1450 + (subIdx % 5) * 110, 1900 + (subIdx % 5) * 120, 2100 + (subIdx % 5) * 150][tierIdx];
      const hMm = bMm + (subIdx % 3) * 50;
      const fcMpa = [35, 50, 80, 65, 75][tierIdx] + (subIdx % 3) * 5;
      const rho = 0.018 + (subIdx % 4) * 0.003;
      const astMm2 = Math.round(bMm * hMm * rho);
      const approxCapKn = (0.65 * 0.80 * (0.85 * fcMpa * bMm * hMm + 420 * astMm2)) / 1000;
      return Object.freeze({
        widthMm: bMm,
        depthMm: hMm,
        coverToCentroidMm: tierIdx >= 2 ? 85 : 60,
        fcMpa,
        fyMpa: tierIdx >= 2 ? 500 : 420,
        totalSteelAreaMm2: astMm2,
        tieType: subIdx % 3 === 1 ? 'SPIRAL' : 'TIED',
        appliedPuKn: Math.round(approxCapKn * (0.42 + (subIdx % 4) * 0.06)),
        appliedMuKnM: Math.round((approxCapKn * (hMm / 1000) * (0.09 + (subIdx % 3) * 0.025))),
      });
    }

    case 'TERZAGHI_TBM_TUNNEL_SETTLEMENT': {
      // Scale from shallow residential footing + 1.8m microtunnel (#226) -> 9.8m TBM-04 HSR (#229) -> 15.4m mega-TBM (#230)
      const isBenchmarkTbm04 = softwareId === 229 && subIdx === 0;
      const diamM = isBenchmarkTbm04
        ? 9.8
        : [1.8 + (subIdx % 4) * 0.3, 4.6 + (subIdx % 4) * 0.5, 8.2 + (subIdx % 4) * 0.6, 9.4 + (subIdx % 5) * 1.1, 12.2 + (subIdx % 5) * 0.8][tierIdx];
      const depthM = isBenchmarkTbm04
        ? 28.5
        : Math.round((diamM * (2.5 + (subIdx % 4) * 0.45)) * 100) / 100;
      return Object.freeze({
        tunnelId: `TBM-04-${softwareId}-S${String(slot).padStart(2, '0')}`,
        cohesionKpa: 28 + tierIdx * 8 + (subIdx % 4) * 4,
        frictionAngleDeg: 31 + tierIdx + (subIdx % 4),
        unitWeightKnPerM3: 19.0 + (subIdx % 4) * 0.4,
        foundationDepthM: [1.6, 3.2, 6.5, 5.2, 7.5][tierIdx] + (subIdx % 3) * 0.4,
        foundationWidthM: [2.2, 4.8, 18.0, 12.5, 22.0][tierIdx] + (subIdx % 3) * 0.8,
        appliedBearingPressureKpa: [185, 410, 820, 680, 920][tierIdx] + subIdx * 12,
        tunnelDiameterM: Math.round(diamM * 100) / 100,
        tunnelAxisDepthM: depthM,
        troughWidthParamK: isBenchmarkTbm04 ? 0.50 : Math.round((0.46 + (subIdx % 4) * 0.03) * 100) / 100,
        volumeLossPct: isBenchmarkTbm04 ? 0.85 : Math.round((0.65 + (subIdx % 5) * 0.10) * 100) / 100,
      });
    }

    case 'HARDY_CROSS_PIPE_NETWORK':
    default: {
      // Scale from 35 L/s subdivision loop (#226) up to 4,200 L/s smart-city trunk ring (#230)
      const inflowScale = [0.10 + subIdx * 0.015, 0.45 + subIdx * 0.05, 1.15 + subIdx * 0.12, 1.80 + subIdx * 0.18, 6.50 + subIdx * 0.55][tierIdx];
      const resistanceScale = [18.0, 2.4, 0.65, 0.32, 0.025][tierIdx] * (1 + (subIdx % 4) * 0.08);
      return Object.freeze({
        inflowScale: Math.round(inflowScale * 1000) / 1000,
        resistanceScale: Math.round(resistanceScale * 10000) / 10000,
        exponentN: subIdx % 2 === 0 ? 2.0 : 1.852,
        sourceHeadM: 65 + tierIdx * 18 + (subIdx % 5) * 4,
        toleranceM: 1e-11,
      });
    }
  }
}

function buildAll500Modules() {
  const modules = [];
  let seqCounter = 7677; // MOD-7677..MOD-8176

  for (const suite of SUITES_REGISTRY) {
    const domainByEngine = SUITE_DOMAIN_CATALOG[suite.softwareId];

    for (let slot = 1; slot <= 100; slot += 1) {
      const engineFamily = ENGINE_FAMILIES[(slot - 1) % ENGINE_FAMILIES.length];
      const subIdx = Math.floor((slot - 1) / ENGINE_FAMILIES.length);
      const titlesForEngine = domainByEngine[engineFamily];
      const baseTitle = titlesForEngine[subIdx % titlesForEngine.length];

      const standardsList = ENGINE_STANDARDS[engineFamily];
      const standardRef = standardsList[(slot + suite.softwareId) % standardsList.length];

      const slotStr = String(slot).padStart(2, '0');
      const moduleId = `${suite.modulePrefix}-${slotStr}`;
      const sequentialModuleId = `MOD-${seqCounter}`;
      seqCounter += 1;

      modules.push(
        Object.freeze({
          moduleId,
          sequentialModuleId,
          softwareId: suite.softwareId,
          suiteCode: suite.code,
          slot,
          track: 'NON_WEB3',
          engineFamily,
          title: `${moduleId} · ${baseTitle}`,
          standardRef,
          invariant: ENGINE_INVARIANTS[engineFamily],
          defaultInput: buildModuleDefaultInput(suite.softwareId, slot, engineFamily),
        })
      );
    }
  }

  return Object.freeze(modules);
}

export const MODULES_REGISTRY = buildAll500Modules();
