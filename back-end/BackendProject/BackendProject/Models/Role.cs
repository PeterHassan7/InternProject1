namespace BackendProject.Models
{
    public class Role
    {
        public int Id { get; set; }
        public String Name { get; set; } = string.Empty;
        public ICollection<RolePermission> RolePermissions { get; set; } = new List<RolePermission>();
    }
}
