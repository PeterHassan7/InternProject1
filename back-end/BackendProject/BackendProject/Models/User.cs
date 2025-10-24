namespace BackendProject.Models
{
    public class User
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string username { get; set; }
        public string password { get; set; }
        public DateTime CreatedAt { get; set; }

        public UserRole? UserRole { get; set; }
    }
}
