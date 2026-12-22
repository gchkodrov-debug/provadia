---
name: robotics
trigger: "@Robotics"
description: "Robotics skills for any robot: 3D perception, collision-free motion planning, visual servoing, robot bring-up, sim2real, agent iteration, MuJoCo simulation, SimReady 3D asset authoring and physics auditing, and a live MuJoCo Studio 3D web sidecar."
timeout_ms: 25000
---
# @Robotics Step-by-Step Execution Playbook (Model #1 & Model #2)

## Step 1 — Parse Robot Embodiment, Task Constraints & Safety Envelope
1. Identify the robot kinematic topology (`6-DOF/7-DOF arm`, `dual-arm`, `wheeled AMR`, `quadruped`, or `23-bone humanoid / Ivo v44`) and load or compile its `URDF` / `MJCF` specification via `OMNI-ROB-031`.
2. Audit `SimReady` physics integrity FIRST via `OMNI-ROB-061` and `OMNI-ROB-062`: confirm every link mass `m > 0`, principal moments satisfy `I_1 + I_2 >= I_3` (`SPD` `3x3` inertia tensor), watertight collision hulls pass `V - E + F = 2(1 - g)`, and joint velocity/torque limits and ISO 10218/15066 separation distances (`OMNI-ROB-081`) are active.

## Step 2 — Generate Mandatory `/plan` Checklist
Emit a concise 5-step execution checklist covering: (a) 3D perception & obstacle registration, (b) IK & collision-free `RRT*` trajectory generation, (c) MuJoCo soft-contact simulation rollout, (d) Sim2Real domain-randomized robustness check, and (e) Live MuJoCo Studio 3D Web Sidecar render verification.

## Step 3 — Execute Deterministic Robotics & Physics Solvers (`SUITE-OMNI-ROBOTICS-100`)
1. **3D Perception (`OMNI-ROB-001..010`)**: Register point-cloud / stereo depth frames into world coordinates and extract obstacle AABBs/capsules and 6D target grasp pose.
2. **Collision-Free Motion & Visual Servoing (`OMNI-ROB-011..030`)**: Solve damped-least-squares IK (`lambda = 0.04`) with null-space manipulability maximization, plan a zero-collision `RRT*` + quintic spline trajectory (`0` obstacle penetrations), and close the terminal grasp loop with `IBVS`/`PBVS` visual servoing and Ferrari-Canny force-closure verification.
3. **MuJoCo Soft-Contact Simulation & Sim2Real (`OMNI-ROB-041..060`)**: Step the semi-implicit Euler + Featherstone `RNEA/ABA` physics solver across `N = 16` `SplitMix64` domain-randomized perturbations (`+-12.5%` payload mass, `+-15%` Coulomb friction, `0-8 ms` bus latency) and verify `100%` task completion and `0` torque/thermal limit breaches.

## Step 4 — Update Live MuJoCo Studio 3D Web Sidecar & Run `/chrome-devtools` Gate
Stream the joint trajectory `q(t)`, green `RRT*` path arc, contact force vectors `(Fx, Fy, Fz)`, and `SimReady SPD Audit: PASS` badge to `/softwares/suite_334.html` (or embedded sidecar drawer) and verify `0` console errors and `60fps` canvas health.

## Step 5 — Record Verified Episode in `/learn` SQLite & 10,016-Bit HDC Memory
Persist the verified `MJCF`/`.glb` asset hash, Sim2Real pass rate, and trajectory receipt into `model_lessons_learned.db` and `OMNI-ROB-099` HDC memory.
