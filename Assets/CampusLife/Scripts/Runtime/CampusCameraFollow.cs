using UnityEngine;

namespace CampusLife
{
    public class CampusCameraFollow : MonoBehaviour
    {
        [SerializeField] private Transform target;
        [SerializeField] private Vector3 offset = new Vector3(0f, 4f, -6f);
        [SerializeField] private float followSpeed = 8f;
        [SerializeField] private float lookHeight = 1.4f;
        [SerializeField] private float orbitSpeed = 3f;

        private float yaw;

        public void SetTarget(Transform newTarget)
        {
            target = newTarget;
        }

        private void LateUpdate()
        {
            if (target == null) return;

            if (Input.GetMouseButton(1))
                yaw += Input.GetAxis("Mouse X") * orbitSpeed;

            Quaternion rotation = Quaternion.Euler(15f, yaw, 0f);
            Vector3 desiredPosition = target.position + rotation * offset;
            transform.position = Vector3.Lerp(
                transform.position, desiredPosition, followSpeed * Time.deltaTime);

            Vector3 lookPoint = target.position + Vector3.up * lookHeight;
            transform.LookAt(lookPoint);
        }
    }
}
