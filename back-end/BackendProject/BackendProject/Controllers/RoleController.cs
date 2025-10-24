using BackendProject.Data;
using BackendProject.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BackendProject.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class RoleController : ControllerBase
    {
        private readonly AppDBContext _context;

        public RoleController(AppDBContext context)
        {
            _context = context;
        }

        // GET: api/role
        [HttpGet]
        public async Task<IActionResult> GetAllUsersWithRoles()
        {
            var users = await _context.Users
                .Include(u => u.UserRole)
                .ThenInclude(ur => ur.Role)
                .Select(u => new
                {
                    u.Id,
                    u.username,
                    Role = u.UserRole != null && u.UserRole.Role != null ? u.UserRole.Role.Name : null
                })
                .ToListAsync();

            return Ok(users);
        }

        // PUT: api/role/{userId}
        [Authorize(Roles = "Admin")]
        [HttpPut("{userId}")]
        public async Task<IActionResult> UpdateUserRole(string userId, [FromBody] RoleChangeRequest request)
        {
            var user = await _context.Users
                .Include(u => u.UserRole)
                .FirstOrDefaultAsync(u => u.Id == userId);

            if (user == null)
                return NotFound("User not found");

            // Find the role entity
            var newRole = await _context.Roles.FirstOrDefaultAsync(r => r.Name == request.UserRole);
            if (newRole == null)
                return BadRequest("Invalid role name");

            // If user already has a role, update it; otherwise, create new
            if (user.UserRole != null)
            {
                user.UserRole.RoleId = newRole.Id;
                _context.UserRole.Update(user.UserRole);
            }
            else
            {
                var ur = new UserRole
                {
                    UserId = user.Id,
                    RoleId = newRole.Id
                };
                _context.UserRole.Add(ur);
            }

            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpGet("all")]
        public async Task<IActionResult> GetRoles()
        {
            var roles = await _context.Roles
                .Select(r => new
                {
                    r.Id,
                    r.Name
                })
                .ToListAsync();

            return Ok(roles);
        }


        // POST: api/role
        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<IActionResult> CreateRole([FromBody] RoleCreateRequest request)
        {
            if (await _context.Roles.AnyAsync(r => r.Name == request.Name))
                return BadRequest("Role already exists");

            var role = new Role { Name = request.Name };
            _context.Roles.Add(role);
            await _context.SaveChangesAsync();

            foreach (var permId in request.PermissionIds)
            {
                _context.RolePermissions.Add(new RolePermission
                {
                    RoleId = role.Id,
                    PermissionId = permId
                });
            }

            await _context.SaveChangesAsync();
            return Ok(role);
        }

        // PUT: api/role/{roleId}/permissions
        [Authorize(Roles = "Admin")]
        [HttpPut("{roleId}/permissions")]
        public async Task<IActionResult> UpdateRolePermissions(int roleId, [FromBody] List<int> permissionIds)
        {
            var role = await _context.Roles.FindAsync(roleId);
            if (role == null) return NotFound();

            var existing = _context.RolePermissions.Where(rp => rp.RoleId == roleId);
            _context.RolePermissions.RemoveRange(existing);

            foreach (var permId in permissionIds)
            {
                _context.RolePermissions.Add(new RolePermission
                {
                    RoleId = roleId,
                    PermissionId = permId
                });
            }

            await _context.SaveChangesAsync();
            return NoContent();
        }


    }



    public class RoleChangeRequest
    {
        public string UserRole { get; set; } = string.Empty;
    }

    public class RoleCreateRequest
    {
        public string Name { get; set; } = string.Empty;
        public List<int> PermissionIds { get; set; } = new();
    }
}
