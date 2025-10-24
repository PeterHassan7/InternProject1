using BackendProject.Data;
using Microsoft.EntityFrameworkCore;

namespace BackendProject.Services
{
    public class RoleService
    {
        private readonly AppDBContext _context;

        public RoleService(AppDBContext context)
        {
            _context = context;
        }

        // Check if a user has a specific role (keep this if needed)
        public bool UserHasRole(string userId, string roleName)
        {
            var userRole = _context.UserRole
                .Include(ur => ur.Role)
                .FirstOrDefault(ur => ur.UserId == userId);

            return userRole != null && userRole.Role != null && userRole.Role.Name == roleName;
        }

        // Get the user's role name
        public string? GetUserRole(string userId)
        {
            return _context.UserRole
                .Include(ur => ur.Role)
                .Where(ur => ur.UserId == userId)
                .Select(ur => ur.Role != null ? ur.Role.Name : null)
                .FirstOrDefault();
        }

        // --- NEW: check if user has a permission ---
        public bool UserHasPermission(string userId, string permissionName)
        {
            var hasPermission = _context.UserRole
                .Include(ur => ur.Role)
                    .ThenInclude(r => r.RolePermissions)
                        .ThenInclude(rp => rp.Permission)
                .Where(ur => ur.UserId == userId)
                .SelectMany(ur => ur.Role.RolePermissions.Select(rp => rp.Permission.Name))
                .Any(p => p == permissionName);

            return hasPermission;
        }

        // Optional: get all permissions of a user
        public List<string> GetUserPermissions(string userId)
        {
            var permissions = _context.UserRole
                .Include(ur => ur.Role)
                    .ThenInclude(r => r.RolePermissions)
                        .ThenInclude(rp => rp.Permission)
                .Where(ur => ur.UserId == userId)
                .SelectMany(ur => ur.Role.RolePermissions.Select(rp => rp.Permission.Name))
                .Distinct()
                .ToList();

            return permissions;
        }
    }
}
