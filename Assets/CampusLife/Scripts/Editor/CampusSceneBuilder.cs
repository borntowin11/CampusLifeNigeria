using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.SceneManagement;
using CampusLife;

namespace CampusLife.Editor
{
    public static class CampusSceneBuilder
    {
        [MenuItem("Campus Life/Build Starter Campus Scene")]
        public static void BuildStarterCampusScene()
        {
            if (!EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo())
                return;

            Scene scene = EditorSceneManager.NewScene(
                NewSceneSetup.DefaultGameObjects, NewSceneMode.Single);

            Material grass = MakeMaterial("Campus Grass", new Color(0.24f, 0.42f, 0.25f));
            Material road = MakeMaterial("Campus Road", new Color(0.18f, 0.19f, 0.21f));
            Material concrete = MakeMaterial("Warm Concrete", new Color(0.68f, 0.66f, 0.59f));
            Material wall = MakeMaterial("Building Sand", new Color(0.78f, 0.68f, 0.50f));
            Material roof = MakeMaterial("Roof Terracotta", new Color(0.48f, 0.19f, 0.12f));
            Material blue = MakeMaterial("Player Blue", new Color(0.12f, 0.35f, 0.85f));

            CreateCube("Campus Ground", new Vector3(0f, -0.5f, 0f),
                new Vector3(100f, 1f, 100f), grass);

            CreateCube("Main Campus Road", new Vector3(0f, 0.02f, -13f),
                new Vector3(12f, 0.15f, 72f), road);
            CreateCube("Entrance Walkway", new Vector3(0f, 0.08f, 0f),
                new Vector3(7f, 0.2f, 25f), concrete);
            CreateCube("Central Plaza", new Vector3(0f, 0.12f, 8f),
                new Vector3(28f, 0.25f, 20f), concrete);

            CreateBuilding("Main Lecture Theatre", new Vector3(-16f, 0f, 17f),
                new Vector3(18f, 9f, 14f), wall, roof);
            CreateBuilding("Campus Library", new Vector3(17f, 0f, 17f),
                new Vector3(16f, 8f, 13f), wall, roof);
            CreateBuilding("Student Union", new Vector3(-17f, 0f, -7f),
                new Vector3(15f, 7f, 12f), wall, roof);
            CreateBuilding("Campus Cafeteria", new Vector3(17f, 0f, -7f),
                new Vector3(15f, 7f, 12f), wall, roof);

            CreateCube("Campus Gate Left", new Vector3(-7f, 3f, -34f),
                new Vector3(2f, 6f, 2f), roof);
            CreateCube("Campus Gate Right", new Vector3(7f, 3f, -34f),
                new Vector3(2f, 6f, 2f), roof);
            CreateCube("Campus Gate Header", new Vector3(0f, 6f, -34f),
                new Vector3(16f, 1.5f, 2f), wall);

            GameObject player = GameObject.CreatePrimitive(PrimitiveType.Capsule);
            player.name = "Prototype Player";
            player.transform.position = new Vector3(0f, 1.2f, -2f);
            Object.DestroyImmediate(player.GetComponent<CapsuleCollider>());
            player.AddComponent<CharacterController>();
            player.GetComponent<Renderer>().sharedMaterial = blue;
            player.AddComponent<CampusPlayerController>();

            Camera camera = Camera.main;
            if (camera == null)
            {
                GameObject cameraObject = new GameObject("Main Camera");
                camera = cameraObject.AddComponent<Camera>();
                camera.tag = "MainCamera";
            }

            camera.transform.position = new Vector3(0f, 5f, -9f);
            CampusCameraFollow follow = camera.GetComponent<CampusCameraFollow>();
            if (follow == null) follow = camera.gameObject.AddComponent<CampusCameraFollow>();
            follow.SetTarget(player.transform);

            Light sun = Object.FindFirstObjectByType<Light>();
            if (sun == null)
            {
                GameObject lightObject = new GameObject("Directional Light");
                sun = lightObject.AddComponent<Light>();
                sun.type = LightType.Directional;
            }
            sun.transform.rotation = Quaternion.Euler(50f, -30f, 0f);
            sun.intensity = 1.1f;

            string folder = "Assets/CampusLife/Scenes";
            if (!AssetDatabase.IsValidFolder("Assets/CampusLife"))
                AssetDatabase.CreateFolder("Assets", "CampusLife");
            if (!AssetDatabase.IsValidFolder(folder))
                AssetDatabase.CreateFolder("Assets/CampusLife", "Scenes");

            EditorSceneManager.SaveScene(scene, folder + "/CampusPrototype.unity");
            Debug.Log("Campus Life starter scene created at " + folder + "/CampusPrototype.unity");
        }

        private static void CreateBuilding(string name, Vector3 position, Vector3 size,
            Material wallMaterial, Material roofMaterial)
        {
            CreateCube(name, position + Vector3.up * (size.y / 2f),
                size, wallMaterial);
            CreateCube(name + " Roof", position + Vector3.up * (size.y + 0.35f),
                new Vector3(size.x + 1f, 0.7f, size.z + 1f), roofMaterial);
        }

        private static GameObject CreateCube(string name, Vector3 position,
            Vector3 scale, Material material)
        {
            GameObject cube = GameObject.CreatePrimitive(PrimitiveType.Cube);
            cube.name = name;
            cube.transform.position = position;
            cube.transform.localScale = scale;
            cube.GetComponent<Renderer>().sharedMaterial = material;
            return cube;
        }

        private static Material MakeMaterial(string name, Color color)
        {
            Shader shader = Shader.Find("Universal Render Pipeline/Lit");
            if (shader == null) shader = Shader.Find("Standard");
            Material material = new Material(shader);
            material.name = name;
            material.color = color;
            return material;
        }
    }
}
