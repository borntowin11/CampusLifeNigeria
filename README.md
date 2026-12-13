# Campus Life Nigeria

A Unity-based 3D campus-life simulation prototype for Android, with a future multiplayer connection to the Student Super App.

## Current starter scope

- A generated blockout campus scene.
- A simple third-person player controller.
- A follow camera.
- Unity Editor menu command to build the prototype scene.

This is an early prototype scaffold, not a finished game. It does not yet include online multiplayer, mobile touch controls, account linking, persistent player data, chat, missions, coins, or production-ready art.

## Recommended Unity setup

1. Install a stable Unity 6 LTS editor using Unity Hub.
2. Create a project using the **Universal 3D (URP)** template.
3. Open this repository's folder or copy its \`Assets\` folder into your Unity project's root.
4. Allow Unity to import and compile the scripts.
5. In Unity, choose **Campus Life > Build Starter Campus Scene** from the top menu.
6. Open \`Assets/CampusLife/Scenes/CampusPrototype.unity\` if it is not already open.
7. Press Play to test the keyboard movement prototype.

## Controls

- WASD or arrow keys: move.
- Shift: run.
- Space: jump.
- Hold the right mouse button and move the mouse: orbit the camera.

The first controller uses Unity's legacy Input Manager for a minimal starter. If input does not respond, open **Edit > Project Settings > Player > Active Input Handling**, select **Both**, and restart Unity.

## Project structure

\`\`\`text
Assets/
  CampusLife/
    Scenes/
    Scripts/
      Editor/
      Runtime/
\`\`\`

## Development direction

The first milestone is a small, stable campus exploration prototype. Multiplayer sessions, mobile controls, avatar customisation, backend identity, progression, and economy will be added in later milestones after the core scene and movement are tested.
