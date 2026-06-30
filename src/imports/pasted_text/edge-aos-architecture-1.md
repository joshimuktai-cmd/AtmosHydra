EDGE Atmos - Airspace Operating System (AOS)

1. Executive Overview
This document presents the formal system architecture, operational workflows, data structures, user interactions, and computational models that govern the Phase‑1 mission lifecycle of the EDGE Atmos Airspace Operating System (AOS).
EDGE Atmos is designed to support real‑time counter‑unmanned aerial system (C‑UAS) operations within a digitally governed airspace. The platform integrates human observations, automated sensor inputs, artificial intelligence reasoning, and tactical asset deployment into a unified operational framework.
The system operates within a deterministic four‑dimensional airspace model defined by:
Latitude
Longitude
Altitude
Time
Within this framework, heterogeneous intelligence inputs originating from both automated sensors and human observers are fused into operational entities. These entities form the basis for algorithmically assisted threat classification and automated mission orchestration.
The Phase‑1 operational lifecycle implemented by the platform consists of the following stages:
Submission of structured Situation Reports (SITREPs) through the Field Mobile Application
Ingestion and real‑time visualization of sensor and SITREP observations in the Control Center
Correlation and classification of intelligence inputs by EDGE Sentinel AI, the system’s threat intelligence engine
Autonomous mission generation by EDGE Strike AI, the mission orchestration engine
Human supervisory intervention when required prior to mission activation
Mission dispatch to counter‑drone operators through the mobile operational interface
Deployment of counter‑drone assets and electromagnetic engagement
Recording of engagement outcomes and generation of an After Action Review (AAR)
Through this loop, the system establishes a continuous observe → understand → act → analyze operational cycle for airspace security.

2. Operational Personas
2.1 Field Observer (Mobile Application)
Field Observers function as distributed sensing nodes within the operational theatre. They provide real‑time observational intelligence regarding aerial activity that may not be fully captured by automated sensors.
Primary responsibilities include:
Creation and submission of SITREPs
Capturing geo‑referenced media evidence
Providing qualitative descriptions of observed aerial activity
Supplying confidence estimates for reported observations
Field observers therefore augment the automated sensor network by contributing human‑verified intelligence inputs.

2.2 Command User (Control Center Application)
Command Users represent supervisory personnel responsible for monitoring the operational airspace picture and overseeing AI‑driven operational decisions.
Primary responsibilities include:
Continuous monitoring of theatre‑wide aerial activity
Reviewing intelligence inputs and AI‑generated threat objects
Supervising automated mission generation
Aborting or modifying missions when necessary
Conducting post‑mission operational analysis
Command Users therefore maintain human oversight of AI‑driven operations.

2.3 Counter‑Drone Operator (Mobile Application)
Counter‑Drone Operators control the field‑deployed counter‑UAS assets used to neutralize hostile drones.
Primary responsibilities include:
Receiving mission assignments
Deploying counter‑drone systems
Executing engagement procedures
Reporting operational outcomes
Operators function as the execution layer of the system’s mission architecture.

3. Field Mobile Application
Situation Report (SITREP) Module

3.1 Field Dashboard
Purpose
The Field Dashboard provides mobile users with a concise operational overview while offering a streamlined entry point for submitting observational intelligence.
Interface Components
Active mission notifications
Nearby alert indicators
SITREP submission shortcut
Primary Action
Create SITREP
Selecting this action transitions the user to the SITREP creation interface.

3.2 SITREP Submission Interface
Purpose
The SITREP interface converts field observations into structured intelligence records compatible with the system’s processing pipeline.
Interface Sections
Metadata Capture
The system automatically captures:
GPS location
Observation timestamp
User identity
Associated operational unit

Threat Description
Users provide structured attributes describing the observed aerial object:
Threat type classification
Alignment category (Friendly / Hostile / Unknown)
Estimated altitude
Estimated heading direction
Estimated speed

Observational Evidence
Users may attach:
Images
Video recordings
Audio recordings
Free‑form textual descriptions
Additionally, the observer provides a confidence score representing perceived reliability of the observation.

Submission Confirmation
Prior to submission, the system presents a summary view of the SITREP.
Upon confirmation:
A unique Intel Object is created
Status is set to Detected – Awaiting AI Correlation

4. Control Center Application
Operational Airspace Interface

4.1 Recognized Unmanned Air Picture (RUAP)
The Control Center provides the authoritative visualization of the operational airspace. This interface integrates radar detections, human observations, AI‑generated threat objects, and active missions into a unified situational display.
Interface Layout
Top Navigation Layer
Theatre selector
Time controls
System navigation
Operational Map Canvas
2D / 3D visualization modes
Terrain rendering
Information Panels
Intelligence feed
Threat analysis panel
Mission activity panel
Temporal Navigation
Operational timeline
Historical playback controls

Visualization Layers
The map dynamically displays:
Radar detections
SITREP markers
Intel Objects
Threat Objects
Counter‑drone asset coverage
Electromagnetic engagement zones
Active mission assets
Neutralized drones

4.2 Intelligence Inspection Panel
The Intelligence Panel provides detailed inspection of individual Intel Objects.
Displayed attributes include:
Intelligence identifier
Source type
Timestamp
Geographic coordinates
Source confidence
Attached media evidence
Correlation status

4.3 Threat Analysis Panel
Threat Objects represent AI‑fused operational entities derived from multiple Intel Objects.
Displayed attributes include:
Threat identifier
Threat classification
Confidence score
Current location
Velocity and heading
Linked intelligence sources
Associated mission activities

4.4 Operational Timeline
The timeline records chronological theatre activity.
Events include:
Intelligence ingestion
Threat creation
Mission activation
Asset deployment
Drone disruption or neutralization
The timeline enables historical replay and analytical reconstruction of events.

5. Theatre Model
A Theatre defines the geographic and operational boundary within which the system governs airspace activity.
Each theatre specifies:
Geographic boundaries
Radar coverage regions
Terrain reference models
Operational command structure
All operational objects—including intelligence, threats, missions, and engagement events—are contextualized within the theatre coordinate system.

6. Threat Intelligence Processing
6.1 Intelligence Sources
EDGE Atmos integrates two primary intelligence streams:
Radar Sensor Telemetry
Radar systems provide continuous aerial detection data including:
Position
Altitude
Velocity
Direction
Signal strength

Human Intelligence (SITREPs)
Field observers contribute visual confirmations and qualitative intelligence.
Each independent observation generates an Intel Object.

6.2 Intel Objects
Intel Objects represent atomic units of observational intelligence.
Each object contains:
Unique identifier
Source type
Timestamp
Geographic location
Kinematic attributes
Confidence score
Multiple Intel Objects may describe the same aerial entity.

7. EDGE Sentinel AI
Threat Intelligence Engine
EDGE Sentinel AI performs multi‑source intelligence fusion and threat classification.
Responsibilities
Correlating heterogeneous intelligence observations
Detecting spatial and temporal continuity
Constructing coherent Threat Objects
Maintaining dynamic confidence scores
Inputs
Radar Intel Objects
SITREP Intel Objects
Historical trajectory data
Terrain and theatre context
Outputs
Threat Objects
Threat confidence scores
Classification labels
Sentinel AI continuously updates threat models as new observations arrive.

8. EDGE Strike AI
Mission Orchestration Engine
EDGE Strike AI converts recognized threats into actionable operational missions.
While Sentinel AI answers "What is happening?", Strike AI answers "What action should be taken?"
Responsibilities
Monitoring active threats
Selecting optimal counter‑drone assets
Generating engagement plans
Initiating mission objects
Inputs
Threat Objects
Asset catalogue
Operational readiness states
Outputs
Mission Objects
Asset assignments
Engagement parameters
Strike AI missions may execute automatically unless aborted by command users.

9. Asset Catalogue
The Asset Catalogue defines all drone and counter‑drone systems available in the theatre.
Each asset entry includes:
Physical specifications
Performance characteristics
Operational constraints
Electromagnetic emission properties
Asset classes include:
Surveillance drones
Commercial drones
Swarm drones
Interceptor drones
Radar systems
RF jamming systems
Directed energy systems

10. Mission Execution
Once a mission becomes active, the backend dispatch system transmits mission assignments to counter‑drone operators.
Execution sequence:
Mission activation
Asset deployment
EM field visualization on the operational map
Engagement monitoring
The system continuously evaluates drone trajectories relative to engagement zones.

11. Drone Neutralization Model
Drone neutralization is modeled as a continuous interaction between drone characteristics and counter‑drone electromagnetic fields.
Exposure accumulates as drones remain within EM fields.
Outcome states include:
Engaged
Disrupted
Neutralized
State transitions occur when accumulated exposure exceeds drone resistance thresholds.

12. Operational Timeline
The timeline records all significant theatre events including:
Intelligence ingestion
Threat creation
Mission activation
Engagement outcomes
The timeline supports both operational monitoring and historical analysis.

13. After Action Review
Following mission completion, the system generates an After Action Review (AAR).
The report includes:
Detection chronology
Mission execution details
Asset utilization metrics
Engagement outcomes
These reviews support operational learning and AI model refinement.

14. Design Principles
System design follows key operational principles:
Cognitive clarity under stress
Deterministic state transitions
Human supervisory control
Complete operational auditability
The interface uses tactical visualization conventions emphasizing high contrast and semantic color encoding.

15. Mission State Lifecycle
Mission states follow the progression:
Detected → Evaluated → Mission Declared → Approved → Active → Neutralized → Completed → Archived
All state transitions are recorded with timestamps and responsible actors.

16. Formal Data Model
The operational data architecture follows a hierarchical entity model designed to preserve traceability from raw intelligence input to final mission outcome.
Entity Hierarchy
Theatre → Intel Object → Threat Object → Mission Object → Neutralization Event → Timeline Event → After Action Review

16.1 Theatre
Defines the operational airspace boundary within which all detections and missions occur.
Fields:
theatre_id
theatre_name
boundary_polygon
radar_coverage_zones
terrain_model_reference
active_status
created_at
updated_at

16.2 Intel Object
Represents a single atomic observation generated from either a radar input or a SITREP submission.
Fields:
intel_id
theatre_id
source_type (RADAR / SITREP)
source_reference_id
observation_timestamp
location_coordinates
altitude_m
heading_deg
speed_mps
source_confidence
attached_media
correlation_status
linked_threat_id
Relationship Rules:
One radar detection creates one Intel Object
One SITREP creates one Intel Object
Multiple Intel Objects may correspond to a single Threat Object

16.3 Threat Object
A Threat Object represents a fused operational entity inferred by EDGE Sentinel AI from correlated Intel Objects.
Fields:
threat_id
theatre_id
classification
confidence_score
current_location
current_altitude
current_velocity
heading
lifecycle_state
linked_intel_ids[]
created_at
updated_at

16.4 Mission Object
Represents an operational response generated by EDGE Strike AI to neutralize a threat.
Fields:
mission_id
theatre_id
linked_threat_id
assigned_asset_ids[]
mission_type
mission_state
start_time
end_time
target_area
engagement_parameters
abortable_until

16.5 Neutralization Event
Represents the computed outcome when a drone interacts with a counter‑drone engagement field.
Fields:
event_id
mission_id
threat_id
counter_asset_id
timestamp
neutralization_score
engagement_state (ENGAGED / DISRUPTED / NEUTRALIZED)
drone_position
em_intensity
exposure_duration

16.6 Timeline Event
Every significant operational state transition produces a timeline event.
Examples:
INTEL_CREATED
THREAT_CREATED
THREAT_UPDATED
MISSION_CREATED
MISSION_STARTED
DRONE_DISRUPTED
DRONE_NEUTRALIZED

17. Reference Asset Catalogue
This section defines representative drone and counter‑drone assets used for simulation, threat modeling, and mission planning within the EDGE Atmos system. The catalogue intentionally spans multiple operational classes including commercial drones, military UAVs, loitering munitions, and swarm platforms.
This section defines representative drone and counter‑drone assets used for simulation and mission planning.
17.1 Drone Assets
DJI Mavic 3 (Commercial Reconnaissance Drone)
asset_id: D_COM_MAVIC3
manufacturer: DJI
weight: 895 g
max_speed: 19 m/s
cruise_speed: 15 m/s
altitude_range: 5–6000 m
endurance: 46 min
radar_cross_section: 0.01 m²
material_profile: polymer composite
communication_frequency: 2.4 / 5.8 GHz
EM vulnerability coefficient: 0.92
DJI Matrice 300 RTK (Industrial Surveillance Drone)
asset_id: D_IND_M300
manufacturer: DJI
weight: 6.3 kg
max_speed: 23 m/s
cruise_speed: 15 m/s
altitude_range: 10–7000 m
endurance: 55 min
radar_cross_section: 0.04 m²
material_profile: carbon fiber composite
communication_frequency: 2.4 / 5.8 GHz
EM vulnerability coefficient: 0.78
Shahed‑136 (Loitering Munition)
asset_id: D_LOI_SHAHED136
manufacturer: HESA
weight: 200 kg
max_speed: 50 m/s
cruise_speed: 40 m/s
altitude_range: 60–4000 m
endurance: 5 hr
radar_cross_section: 0.3 m²
material_profile: composite + aluminum
communication_frequency: satellite / inertial
EM vulnerability coefficient: 0.35
Bayraktar TB2 (Tactical UAV)
asset_id: D_TAC_TB2
manufacturer: Baykar
weight: 650 kg
max_speed: 70 m/s
cruise_speed: 36 m/s
altitude_range: 100–7600 m
endurance: 27 hr
radar_cross_section: 0.6 m²
material_profile: composite airframe
communication_frequency: SATCOM / LOS
EM vulnerability coefficient: 0.28
Parrot Anafi USA (Recon Drone)
asset_id: D_REC_ANAFI
manufacturer: Parrot
weight: 500 g
max_speed: 15 m/s
cruise_speed: 12 m/s
altitude_range: 5–4500 m
endurance: 32 min
radar_cross_section: 0.008 m²
material_profile: polymer composite
communication_frequency: 2.4 / 5 GHz
EM vulnerability coefficient: 0.90
Switchblade 300 (Loitering Munition)
asset_id: D_LOI_SWITCH300
manufacturer: AeroVironment
weight: 2.5 kg
max_speed: 45 m/s
cruise_speed: 30 m/s
altitude_range: 10–1500 m
endurance: 15 min
radar_cross_section: 0.05 m²
material_profile: composite
communication_frequency: encrypted RF link
EM vulnerability coefficient: 0.55

17.2 Counter‑Drone Assets
DedroneDefender RF Jammer
asset_id: CD_RF_DEDRONE
deployment_mode: PORTABLE
manufacturer: Dedrone
operational_range: 1500 m
supported_frequencies: 2.4 / 5.8 GHz / GNSS
peak_power: 400 W
antenna_type: directional
azimuth_coverage: 60°
elevation_coverage: 40°
DroneGun Tactical Jammer
asset_id: CD_RF_DRONEGUN
deployment_mode: PORTABLE
manufacturer: DroneShield
operational_range: 2000 m
supported_frequencies: 433 MHz / 915 MHz / 2.4 GHz / 5.8 GHz / GNSS
peak_power: 500 W
antenna_type: directional
azimuth_coverage: 50°
elevation_coverage: 35°
SkyWarden Counter‑UAS System
asset_id: CD_SYS_SKYWARDEN
deployment_mode: MOBILE
manufacturer: Raytheon
operational_range: 5000 m
supported_frequencies: multi‑band RF jamming
peak_power: 1500 W
antenna_type: phased array
azimuth_coverage: 120°
elevation_coverage: 60°
HELIOS Directed Energy System
asset_id: CD_DEW_HELIOS
deployment_mode: FIXED
manufacturer: Lockheed Martin
operational_range: 2500 m
peak_power: 60000 W
beam_divergence: 0.5 mrad
Rheinmetall Skynex C‑RAM System
asset_id: CD_SYS_SKYNEX
deployment_mode: FIXED
manufacturer: Rheinmetall
operational_range: 4000 m
engagement_type: programmable airburst ammunition
radar_integrated: yes
fire_rate: 1000 rounds/min
Anduril Anvil Interceptor Drone
asset_id: CD_INT_ANVIL
deployment_mode: MOBILE
manufacturer: Anduril
operational_range: 3000 m
max_speed: 60 m/s
intercept_method: kinetic collision
Fortem DroneHunter F700
asset_id: CD_INT_DRONEHUNTER
deployment_mode: MOBILE
manufacturer: Fortem Technologies
operational_range: 5000 m
intercept_method: net capture
max_speed: 55 m/s
Israel Drone Dome System
asset_id: CD_RF_DRONEDOME
deployment_mode: FIXED
manufacturer: Rafael
operational_range: 3500 m
supported_frequencies: multi‑band RF jamming
radar_integrated: yes
optical_tracking: yes

18. Electromagnetic Field Model
The EM field emitted by a counter‑drone system is modeled as a volumetric spatial region.
Let the jammer origin be J(xj,yj,zj) and drone position be D(xd,yd,zd).
Distance between them:
R = sqrt((xd−xj)^2 + (yd−yj)^2 + (zd−zj)^2)
Horizontal azimuth angle:
theta = atan2(yd − yj, xd − xj)
Elevation angle:
phi = atan2(zd − zj, sqrt((xd − xj)^2 + (yd − yj)^2))
A drone lies inside the EM field if:
R ≤ Rmax
theta within azimuth limits
phi within elevation limits
Distance Attenuation
Signal intensity decays with distance:
I(R) = Ppeak / (1 + (R / R0)^alpha)
Where:
Ppeak = transmitter power
R0 = reference distance
alpha = attenuation coefficient
Directional Gain
For directional antennas:
G(theta,phi) = cos^n(theta_offset) * cos^m(phi_offset)
For omnidirectional systems:
G = 1
Effective EM Intensity
I_eff = I(R) * G(theta,phi) * F_match
Where F_match represents frequency compatibility between jammer and drone communication systems.

19. Neutralization Computation
Drone neutralization is modeled as a resistance‑versus‑exposure interaction.
Exposure Accumulation
Exposure increases over time while the drone remains within the EM field:
E(t + dt) = E(t) + I_eff * dt
Drone Resistance
Resistance is determined by structural properties and motion:
Resist = M_mat * (1 − V_em) * (1 + 0.01 * speed) * (1 + 0.001 * altitude)
Where:
M_mat = material robustness coefficient
V_em = EM vulnerability coefficient
Neutralization Score
S = (E * V_em) / Resist
State Thresholds
S < 8 → ENGAGED
8 ≤ S < 16 → DISRUPTED
S ≥ 16 → NEUTRALIZED
These thresholds determine whether a drone loses control link, experiences navigation failure, or becomes fully neutralized.

19.1 Sample Neutralization Scenario
This example demonstrates the neutralization of a DJI Mavic 3 drone by a DroneGun Tactical Jammer.
Scenario Setup
Drone:
Model: DJI Mavic 3
Speed: 14 m/s
Altitude: 120 m
EM vulnerability coefficient: 0.92
Counter‑Drone System:
Asset: DroneGun Tactical Jammer
Peak Power: 500 W
Operational Range: 2000 m
Distance between jammer and drone:
R = 300 m
Reference distance:
R0 = 100 m
Attenuation coefficient:
alpha = 2
Step 1 — Compute Signal Intensity
I(R) = Ppeak / (1 + (R/R0)^alpha)
I(R) = 500 / (1 + (300/100)^2)
I(R) = 500 / (1 + 9)
I(R) = 500 / 10
I(R) = 50
Assuming directional gain factor:
G = 0.8
Effective intensity:
I_eff = 50 × 0.8 = 40

Step 2 — Exposure Accumulation
Assume drone remains inside the EM cone for 6 seconds.
E = I_eff × time
E = 40 × 6 = 240

Step 3 — Compute Resistance
Assume material coefficient:
M_mat = 1.2
Resist = M_mat × (1 − V_em) × (1 + 0.01×speed) × (1 + 0.001×altitude)
Resist = 1.2 × (1 − 0.92) × (1 + 0.14) × (1 + 0.12)
Resist = 1.2 × 0.08 × 1.14 × 1.12
Resist ≈ 0.122

Step 4 — Neutralization Score
S = (E × V_em) / Resist
S = (240 × 0.92) / 0.122
S ≈ 1812

Step 5 — Outcome
Since:
S ≥ 16
The drone state transitions to:
NEUTRALIZED
In practice this corresponds to loss of command link and forced landing or crash depending on drone firmware behavior.

20. End‑to‑End Demonstration Scenario
This section illustrates a full operational demonstration of the EDGE Atmos mission lifecycle from initial detection to drone neutralization.
Scenario: Intruding Surveillance Drone Over Protected Airspace
Stage 1 — Initial Detection
A radar unit within the theatre detects a small aerial object at:
Location: 26.91N, 75.79E
Altitude: 140 m
Speed: 13 m/s
The radar system generates an Intel Object which immediately appears on the Control Center map.

Stage 2 — Human Observation
A nearby field observer visually confirms the drone and submits a SITREP using the mobile application.
The SITREP includes:
Drone description
Video evidence
Confidence score: 0.85
A second Intel Object is created.

Stage 3 — Threat Fusion (EDGE Sentinel AI)
Sentinel AI correlates both Intel Objects and determines that they describe the same aerial entity.
The system creates a Threat Object classified as:
Commercial Reconnaissance Drone
Confidence score: 0.93
The threat appears on the Control Center RUAP interface.

Stage 4 — Mission Generation (EDGE Strike AI)
Strike AI evaluates available assets in the catalogue and determines that a DroneGun Tactical Jammer operated by a nearby counter‑drone team is the optimal engagement system.
A mission object is automatically generated.
Mission parameters:
Target: Threat T‑104
Asset: CD_RF_DRONEGUN
Engagement radius: 2000 m

Stage 5 — Mission Dispatch
The mission is transmitted to the Counter‑Drone Operator mobile application.
Operator receives:
Mission ID M‑884
The operator activates the jammer and aligns the directional antenna with the drone trajectory.

Stage 6 — Engagement Monitoring
The drone enters the jammer’s electromagnetic field.
The system computes exposure accumulation in real time.
The Control Center map displays:
drone trajectory
jammer EM field
engagement intensity

Stage 7 — Drone Neutralization
After 6 seconds of exposure the neutralization score crosses the threshold.
The drone loses command link and begins uncontrolled descent.
The system records a Neutralization Event.

Stage 8 — Timeline Recording
The operational timeline now shows:
radar detection
SITREP submission
threat classification
mission activation
engagement start
drone neutralized

Stage 9 — After Action Review
The system automatically generates an After Action Review containing:
detection timeline
AI reasoning log
mission execution metrics
neutralization analytics
The AAR is archived for training, analytics, and model refinement.

21. API Architecture
The backend exposes a structured API layer enabling communication between system components.
Primary API categories include:
SITREP submission APIs
intelligence retrieval APIs
threat monitoring APIs
mission orchestration APIs
telemetry streaming APIs
All endpoints enforce authentication, role‑based authorization, and immutable audit logging.
The backend provides an API layer enabling communication between:
Mobile applications
Control Center interfaces
AI processing services
APIs support:
SITREP submission
Intelligence retrieval
Threat monitoring
Mission orchestration
Telemetry streaming
All endpoints enforce authentication, role‑based authorization, and immutable audit logging.


