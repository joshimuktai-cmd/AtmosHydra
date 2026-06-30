EDGE Atmos Agentic AI Architecture

1. Overview
EDGE Atmos employs two specialized agentic artificial intelligence systems that together power the autonomous decision loop of the airspace defense platform.
These systems are:
EDGE Sentinel AI — Threat Intelligence and Sensor Fusion Engine
EDGE Strike AI — Mission Planning and Engagement Orchestration Engine
Together they form the cognitive backbone of the platform's Observe → Understand → Act operational loop.

2. System Role Separation
The two AI systems operate in a layered architecture.
Layer
AI System
Core Function
Intelligence Layer
Sentinel AI
Understand what objects exist in the airspace
Decision Layer
Strike AI
Determine how to respond to threats

Sentinel AI transforms raw observations into Threat Objects.
Strike AI transforms Threat Objects into Mission Objects.

3. EDGE Sentinel AI
Threat Intelligence and Sensor Fusion Engine
3.1 Objective
Sentinel AI continuously converts heterogeneous intelligence inputs into a coherent, temporally stable, and operationally actionable airspace picture.
It answers the question:
"What entities exist in the airspace, what are they likely to be, and how confident are we in that assessment?"

3.2 System Design Philosophy
Sentinel AI should not be implemented as a monolithic black box. It should be built as a layered intelligence pipeline combining deterministic tracking logic, probabilistic inference, and model-based classification.
A robust production architecture should contain the following layers:
Ingestion Layer — receives radar, SITREP, and metadata inputs
Normalization Layer — standardizes coordinates, timestamps, units, and feature schema
Association Layer — determines whether new Intel Objects belong to existing tracks or represent new entities
State Estimation Layer — estimates the latent motion state of each tracked object
Classification Layer — estimates the likely class of the object
Confidence Layer — computes overall threat confidence and data quality confidence
Threat Object Manager — creates, updates, merges, splits, and closes Threat Objects
This architecture makes the system auditable, debuggable, and suitable for high-consequence operational environments.

3.3 Inputs
Sentinel AI ingests multiple intelligence streams:
Radar Telemetry
Position
Velocity
Heading
Radar cross section
Signal strength
Sensor source ID
Track update frequency
SITREP Intelligence
Visual observations
Images
Video
Operator classification
Observer confidence
Observation timestamp
Observer location
Historical Tracking Data
Previous observations
Motion continuity
Past classification states
Historical confidence evolution
Theatre Context
Terrain model
Restricted zones
Known drone corridors
Known launch areas
Asset catalogue priors

3.4 Core Capabilities
Multi-Source Data Correlation
Sentinel AI groups Intel Objects that likely correspond to the same aerial entity.
Correlation signals include:
spatial proximity
trajectory similarity
timestamp alignment
heading consistency
altitude consistency
speed continuity
source reliability
A recommended implementation is a gated association pipeline:
Generate candidate threat tracks within a spatial-temporal gate
Compute an association score for each candidate
Select the best match if score exceeds threshold
Otherwise instantiate a new Threat Object
A representative association score may be defined as:
A(i, t) = w_d · D_space + w_v · D_velocity + w_h · D_heading + w_a · D_altitude + w_tau · D_time + w_s · R_source
Where:
i = incoming Intel Object
t = candidate Threat Object
D_space = normalized spatial distance score
D_velocity = velocity mismatch score
D_heading = heading mismatch score
D_altitude = altitude mismatch score
D_time = elapsed time mismatch score
R_source = source reliability score
Lower scores imply a better match. A Hungarian assignment or greedy gated matcher can be used for batch association.

Trajectory Reconstruction
The system constructs a continuous motion path using Kalman filtering, extended Kalman filtering, or particle filtering depending on sensor quality and maneuver complexity.
Recommended state vector:
x = [x, y, z, vx, vy, vz]^T
State transition:
x_k = F x_(k-1) + w_k
Observation model:
z_k = H x_k + v_k
Where:
F = motion transition matrix
H = observation matrix
w_k = process noise
v_k = measurement noise
Outputs include:
predicted position
velocity smoothing
trajectory forecasting
covariance of estimation uncertainty
Uncertainty ellipsoids should be persisted because they are operationally useful for downstream mission planning.

Threat Classification
Sentinel AI evaluates object characteristics against known asset profiles in the asset catalogue.
Classification categories include:
Commercial Drone
Surveillance UAV
Loitering Munition
Tactical UAV
Swarm Unit
Unknown Aerial Object
A practical production approach is a hybrid classifier combining:
rules based on kinematics and signatures
Bayesian updating using prior asset likelihoods
supervised model inference over engineered features
Representative feature vector:
f = [speed, altitude, climb_rate, turn_rate, radar_cross_section, rf_signature, endurance_estimate, source_mix, path_shape]
Posterior class estimate:
P(C_k | f) ∝ P(f | C_k) · P(C_k)
Where:
C_k = candidate class
P(C_k) = prior probability conditioned on theatre context
P(f | C_k) = likelihood of observing features given that class
The chosen class is:
C = argmax_k P(C_k | f)*

Threat Confidence Scoring
Each threat receives a confidence score derived from:
number of correlated observations
sensor reliability
trajectory consistency
visual confirmation
classification certainty
recency of last observation
A recommended confidence formulation is:
Conf_threat = σ(β0 + β1·N_obs + β2·R_sensor + β3·T_consistency + β4·V_confirm + β5·Cls_certainty − β6·Staleness)
Where:
σ is a sigmoid squashing function
N_obs = number of correlated observations
R_sensor = weighted source reliability
T_consistency = track continuity score
V_confirm = visual corroboration score
Cls_certainty = classification confidence
Staleness = time since last reliable observation
Score range:
0.0 → 1.0
This confidence should be recalculated on every significant state update.

3.5 Decision Logic
Sentinel AI makes four major decisions repeatedly:
Decision 1 — Does this new Intel Object belong to an existing Threat Object?
Uses association score and gating thresholds.
Decision 2 — If not, should a new Threat Object be created?
Create a new threat when:
no existing track passes the association threshold
source confidence exceeds a minimum threshold
observation lies within valid theatre boundaries
Decision 3 — What is the likely class of the object?
Uses hybrid classification pipeline described above.
Decision 4 — How dangerous is this object operationally?
Beyond identity confidence, Sentinel AI should compute a threat severity score.
A representative severity score may be:
Severity = λ1·Intent + λ2·Capability + λ3·Proximity + λ4·ProtectedZoneRisk + λ5·TrajectoryRisk
Where:
Intent = estimated hostile intent from behavior
Capability = likely payload / platform threat potential
Proximity = closeness to defended assets
ProtectedZoneRisk = whether trajectory intersects restricted areas
TrajectoryRisk = predicted future path risk
This severity score is then passed to Strike AI for mission prioritization.

3.6 Outputs
Sentinel AI generates the following entities:
Threat Object
Attributes:
threat_id
classification
confidence_score
severity_score
current_position
trajectory
covariance
associated_intel_ids
state_history
Threat Updates
Threat Objects continuously update as new intelligence arrives.
Threat Lifecycle States
Suggested states:
DETECTED
TRACKED
CLASSIFIED
HIGH_CONFIDENCE_THREAT
LOST
CLOSED

3.7 Processing Pipeline
Sentinel AI operates through the following pipeline:
Intel ingestion
Coordinate and timestamp normalization
Gated candidate search
Multi-object association
State estimation update
Feature extraction
Classification inference
Threat confidence update
Severity scoring
Threat object creation or update

3.8 How to Build Sentinel AI
A practical build plan should proceed in stages:
Phase A — Deterministic Baseline
Build Intel Object ingestion service
Implement track gating and nearest-neighbor association
Add Kalman tracker for motion continuity
Add rule-based classification
Persist Threat Objects and update history
Phase B — Probabilistic Upgrade
Replace hard association with scored matching
Add Bayesian or learned class probabilities
Add confidence and severity scoring
Add threat merge / split logic
Phase C — Operational Hardening
Add explainability outputs for each decision
Add uncertainty propagation
Add confidence decay over time
Add offline evaluation harness with recorded theatre runs
Key engineering services required:
realtime event bus
feature store
threat state store
model inference service
analytics and replay service

4. EDGE Strike AI
Mission Planning and Engagement Orchestration Engine
4.1 Objective
Strike AI determines the optimal tactical response to active threats.
It answers the question:
"What action should be taken, by which asset, at what time, and with what expected probability of neutralization?"

4.2 System Design Philosophy
Strike AI should be implemented as a constrained optimization and orchestration system rather than as a purely generative planner.
A robust production architecture should include:
Threat Intake Layer — consumes Threat Objects from Sentinel AI
Eligibility Layer — filters threats that require action
Asset Feasibility Layer — identifies assets that can engage
Scoring Layer — ranks feasible asset-response pairings
Mission Synthesis Layer — creates executable Mission Objects
Dispatch Layer — routes mission to operators and systems
Supervisory Control Layer — supports aborts, holds, and overrides

4.3 Inputs
Strike AI consumes several operational inputs:
Threat Objects
Provided by Sentinel AI.
Includes:
threat location
threat trajectory
classification
confidence score
severity score
predicted path
Asset Catalogue
Available defensive systems including:
RF jammers
interceptor drones
directed energy systems
kinetic counter-drone systems
Asset Status
Operational readiness including:
availability
location
deployment mode
setup time
battery or power reserves
current assignment status
Theatre Constraints
Operational rules including:
restricted zones
engagement authorization
minimum collateral-risk conditions
line-of-sight constraints
mobility constraints

4.4 Core Capabilities
Threat Eligibility Decision
Not every threat should trigger an immediate mission. Strike AI should first determine whether intervention is warranted.
A representative mission-trigger score may be:
Trigger = α1·Conf_threat + α2·Severity + α3·ProtectedZoneRisk + α4·TimeToImpact^{-1}
If:
Trigger ≥ T_mission
then mission planning is initiated.

Asset Selection
Strike AI identifies the most suitable defensive asset.
Selection criteria include:
engagement range
compatibility with threat class
response time
expected neutralization probability
operator proximity
setup time
collateral risk
current asset workload
A recommended feasible-set filter is:
Feasible(a, t) = 1 if all of the following hold:
threat lies within asset operational range after setup delay
threat altitude lies within asset engagement band
asset supports relevant engagement mode for that threat class
asset readiness status is operational
engagement satisfies theatre rules
Otherwise:
Feasible(a, t) = 0

Engagement Geometry Planning
Strike AI determines optimal engagement positioning.
Calculations include:
interception geometry
EM coverage overlap
predicted drone trajectory
time-to-engagement
line-of-sight viability
For an EM asset, the future target position can be estimated as:
p_target(t + Δt) = p_t + v_t · Δt
Strike AI must determine whether this predicted point falls within the asset field envelope after deployment latency.
For interceptor drones, a basic reachability test is:
T_intercept = ||p_target - p_asset|| / v_interceptor
Mission is feasible only if:
T_intercept ≤ T_window
where T_window is the predicted time before the target exits the viable engagement space.

Mission Scoring
Among feasible asset-threat pairings, Strike AI should rank options using a mission utility score.
A representative mission utility function is:
U(a, t) = γ1·P_neutralize + γ2·Priority − γ3·ResponseTime − γ4·CollateralRisk − γ5·AssetOpportunityCost
Where:
P_neutralize = predicted probability of successful neutralization
Priority = function of threat severity and protected zone risk
ResponseTime = deployment + travel + setup time
CollateralRisk = operational risk of using that asset in that area
AssetOpportunityCost = loss of future optionality if the asset is committed now
The selected action is:
a = argmax_a U(a, t)*

Neutralization Probability Estimation
Strike AI should explicitly estimate mission success probability.
For EM-based assets, a practical formulation is:
P_neutralize = σ(δ0 + δ1·ExposurePotential + δ2·FreqMatch + δ3·ThreatVulnerability − δ4·Maneuverability − δ5·DistancePenalty)
For interceptor systems, a representative formulation is:
P_neutralize = σ(η0 + η1·Reachability + η2·SpeedAdvantage + η3·SensorLockQuality − η4·TargetEvasionPotential)
These functions should initially be hand-tuned and later calibrated using operational outcomes.

Mission Creation
Once a response is determined, Strike AI generates a Mission Object.
Mission attributes:
mission_id
target_threat_id
assigned_asset
engagement_area
mission_priority
launch_time
expected_neutralization_probability
abortable_until
rationale_summary

4.5 Outputs
Strike AI produces:
Mission Object
Contains:
assigned asset
engagement parameters
expected neutralization probability
priority
timing plan
rationale trace
Mission Dispatch
Mission is transmitted to the mobile application of the operator.
Mission Lifecycle Updates
Suggested states:
PLANNED
QUEUED
DISPATCHED
ACTIVE
ABORTED
COMPLETED

4.6 Autonomous Decision Logic
Strike AI may execute missions automatically when all of the following are true:
threat confidence exceeds threshold
threat severity exceeds threshold
asset availability confirmed
feasibility constraints satisfied
expected neutralization probability exceeds threshold
policy and theatre rules satisfied
Command users retain the ability to abort missions prior to execution.
A recommended auto-dispatch rule is:
Dispatch if:
Conf_threat ≥ T_conf AND Severity ≥ T_sev AND P_neutralize ≥ T_p AND CollateralRisk ≤ T_col
Otherwise hold for supervisory review.

4.7 How to Build Strike AI
A practical build plan should proceed in stages:
Phase A — Rule-Based Mission Planner
Build threat intake and eligibility rules
Add asset feasibility filters
Add hand-authored asset ranking logic
Create Mission Object generator and dispatch workflow
Phase B — Scored Optimization Planner
Add mission utility scoring
Add neutralization probability estimators
Add opportunity cost and multi-threat prioritization
Add abort and re-plan logic
Phase C — Adaptive Planner
Learn parameter weights from AAR outcomes
Calibrate asset success models
Add scenario simulation for policy testing
Add what-if planning and counterfactual comparisons
Core technical services required:
asset state service
mission planner service
optimization engine
rules and policy engine
dispatch gateway
operator feedback ingestion service

Mission Planning and Engagement Orchestration Engine
4.1 Objective
Strike AI determines the optimal tactical response to active threats.
It answers the question:
"What action should be taken to neutralize this threat?"

4.2 Inputs
Strike AI consumes several operational inputs:
Threat Objects
Provided by Sentinel AI.
Includes:
threat location
threat trajectory
classification

Asset Catalogue
Available defensive systems including:
RF jammers
interceptor drones
directed energy systems

Asset Status
Operational readiness including:
availability
location
deployment mode

Theatre Constraints
Operational rules including:
restricted zones
engagement authorization

4.3 Core Capabilities
Asset Selection
Strike AI identifies the most suitable defensive asset.
Selection criteria include:
engagement range
compatibility with threat class
response time

Engagement Geometry Planning
Strike AI determines optimal engagement positioning.
Calculations include:
interception geometry
EM coverage overlap
n- predicted drone trajectory

Mission Creation
Once a response is determined, Strike AI generates a Mission Object.
Mission attributes:
mission_id
target_threat_id
assigned_asset
engagement_area
mission_priority

4.4 Outputs
Strike AI produces:
Mission Object
Contains:
assigned asset
engagement parameters
expected neutralization probability
Mission Dispatch
Mission is transmitted to the mobile application of the operator.

4.5 Autonomous Decision Logic
Strike AI may execute missions automatically when:
threat confidence exceeds threshold
asset availability confirmed
engagement rules satisfied
Command users retain the ability to abort missions prior to execution.

3.9 Simplified Sentinel AI Decision Matrix
The following matrix summarizes the major decision factors used by Sentinel AI when processing incoming Intel Objects and maintaining Threat Objects.
Decision Stage
Key Factors Considered
Indicators
Resulting Action
Intel Association
spatial distance, time delta, velocity similarity, heading similarity, altitude similarity, sensor reliability
association score A(i,t) below threshold
Attach Intel Object to existing Threat Object
New Threat Creation
absence of viable association, source confidence, theatre boundary validity
no candidate track with score below threshold
Create new Threat Object
Track Update
trajectory continuity, sensor update rate, covariance uncertainty
stable motion model prediction
Update threat trajectory and kinematic state
Threat Classification
speed profile, altitude band, radar cross section, RF signature, endurance estimate
classification probability P(Ck
f)
Confidence Update
number of observations, sensor reliability, visual confirmation, time since last update
Conf_threat score
Update threat confidence value
Threat Severity
protected zone proximity, trajectory risk, platform capability, intent inference
severity score
Pass severity to Strike AI

The matrix above represents the simplified operational reasoning that occurs repeatedly during the Sentinel AI processing loop.

4.8 Simplified Strike AI Decision Matrix
Strike AI evaluates threats and determines tactical responses using the following decision matrix.
Decision Stage
Key Factors Considered
Indicators
Resulting Action
Mission Trigger
threat confidence, severity score, protected zone risk, time-to-impact
Trigger score ≥ mission threshold
Begin mission planning
Asset Feasibility
asset range, altitude envelope, engagement mode compatibility, readiness status
Feasible(a,t) = 1
Include asset in candidate set
Engagement Geometry
predicted target position, time to intercept, EM coverage geometry, line-of-sight
geometry constraints satisfied
Engagement considered viable
Mission Scoring
neutralization probability, response time, collateral risk, asset opportunity cost
mission utility U(a,t)
Rank candidate responses
Asset Selection
maximum mission utility score
argmax U(a,t)
Select optimal asset
Dispatch Decision
threat confidence threshold, severity threshold, predicted success probability, collateral risk
policy rule satisfied
Dispatch mission automatically

This matrix summarizes the simplified reasoning logic used by Strike AI when transforming Threat Objects into operational Mission Objects.

5. Interaction Between Sentinel and Strike AI
The two AI systems operate in a continuous loop.
Sentinel AI produces Threat Objects.
Strike AI consumes Threat Objects and produces Mission Objects.
Mission outcomes feed back into Sentinel AI for learning and threat modeling.
A more precise closed-loop representation is:
Intel Objects → Sentinel Association & Classification → Threat Objects → Strike Feasibility & Scoring → Mission Objects → Engagement Outcomes → AAR Feedback → Model Calibration
Key interfaces between the two systems:
threat_id
classification
confidence_score
severity_score
predicted trajectory
uncertainty envelope
Strike AI should never consume raw intel directly in normal operation; it should consume Sentinel’s consolidated threat state.

6. Continuous Learning
Both AI systems improve over time through:
After Action Review data
historical mission outcomes
updated asset performance models
operator feedback on false positives and false negatives
Sentinel Learning Signals
incorrect track merges
missed associations
wrong classifications
confidence miscalibration
Strike Learning Signals
asset selection success rate
time-to-engagement performance
predicted vs actual neutralization success
unnecessary mission dispatch rate
Training pipelines should incorporate engagement outcomes to refine prediction accuracy, but all learned updates should remain bounded by explicit operational safety rules.

7. Recommended Technical Stack
A practical implementation stack for both agentic AIs should include:
Realtime Processing
event streaming backbone
low-latency state store
websocket or pub/sub update layer
Model Execution
feature extraction service
model inference service
rules engine
optimization service
Persistence
operational Postgres store
timeseries telemetry store
object storage for SITREP media and replay archives
Training and Evaluation
offline simulation environment
labelled replay datasets
A/B model evaluation framework
calibration and model registry tooling


