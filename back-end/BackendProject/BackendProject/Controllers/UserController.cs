using BackendProject.Data;
using BackendProject.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Collections.Concurrent;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;

namespace BackendProject.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UserController : ControllerBase
    {
        private readonly AppDBContext _context;
        private readonly PasswordHasher<User> _passwordHasher;
        private readonly IConfiguration _configuration;

        private static ConcurrentDictionary<string, string> RefreshTokens = new();

        public UserController(AppDBContext context, IConfiguration configuration)
        {
            _context = context;
            _passwordHasher = new PasswordHasher<User>();
            _configuration = configuration;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] UserLoginRequest login)
        {
            var user = _context.Users.FirstOrDefault(u => u.username == login.username);
            if (user == null)
                return Unauthorized("Invalid username or password.");

            var result = _passwordHasher.VerifyHashedPassword(user, user.password, login.password);
            if (result == PasswordVerificationResult.Failed)
                return Unauthorized("Invalid username or password.");

            var role = await _context.UserRole
    .Where(ur => ur.UserId == user.Id)
    .Select(ur => ur.Role != null ? ur.Role.Name : null) // get role name
    .FirstOrDefaultAsync();


            var key = Encoding.UTF8.GetBytes(_configuration["JwtSettings:SecretKey"]);
            var tokenHandler = new JwtSecurityTokenHandler();

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(new[]
{
    new Claim(ClaimTypes.Name, user.username),
    new Claim(ClaimTypes.NameIdentifier, user.Id),
    new Claim(ClaimTypes.Role, role ?? "")
}),
                Expires = login.RememberMe ? DateTime.UtcNow.AddDays(7) : DateTime.UtcNow.AddHours(1),
                Issuer = "https://localhost:5057",
                Audience = "https://localhost:5057",
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
            };
            var accessToken = tokenHandler.CreateToken(tokenDescriptor);
            var jwtToken = tokenHandler.WriteToken(accessToken);

            var refreshToken = GenerateRefreshToken();

            RefreshTokens.AddOrUpdate(user.username, refreshToken, (k, v) => refreshToken);

            return Ok(new
            {
                token = jwtToken,
                refreshToken = refreshToken,
                role = role
            });
        }

        [HttpPost("register")]
        public IActionResult Register([FromBody] User newUser)
        {
            var existing = _context.Users.FirstOrDefault(u => u.username == newUser.username);
            if (existing != null)
                return BadRequest("Username already exists.");

            newUser.password = _passwordHasher.HashPassword(newUser, newUser.password);
            newUser.CreatedAt = DateTime.UtcNow;

            _context.Users.Add(newUser);
            _context.SaveChanges();

            var key = Encoding.UTF8.GetBytes(_configuration["JwtSettings:SecretKey"]);
            var tokenHandler = new JwtSecurityTokenHandler();
            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(new[]
{
    new Claim(ClaimTypes.Name, newUser.username),
    new Claim(ClaimTypes.NameIdentifier, newUser.Id)
}),
                Expires = DateTime.UtcNow.AddHours(1),
                Issuer = "https://localhost:5057",
                Audience = "https://localhost:5057",
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
            };
            var token = tokenHandler.CreateToken(tokenDescriptor);
            var jwtToken = tokenHandler.WriteToken(token);

            return Ok(new { token = jwtToken });
        }

        [Authorize]
        [HttpDelete("me")]
        public async Task<IActionResult> DeleteAccount()
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized(new { message = "Invalid token or user not authenticated" });
            }

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
            if (user == null)
            {
                return NotFound(new { message = "User not found" });
            }

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Your account has been permanently deleted" });
        }


        [HttpPost("refresh-token")]
        public IActionResult RefreshToken([FromBody] TokenApiModel tokenApiModel)
        {
            if (tokenApiModel is null)
                return BadRequest("Invalid request");

            var accessToken = tokenApiModel.AccessToken;
            var refreshToken = tokenApiModel.RefreshToken;

            var principal = GetPrincipalFromExpiredToken(accessToken);
            if (principal == null)
                return BadRequest("Invalid access token or refresh token");

            var username = principal.Identity.Name;

            if (!RefreshTokens.TryGetValue(username, out var savedRefreshToken) || savedRefreshToken != refreshToken)
                return BadRequest("Invalid refresh token");

            var key = Encoding.UTF8.GetBytes(_configuration["JwtSettings:SecretKey"]);
            var tokenHandler = new JwtSecurityTokenHandler();

            var newTokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(new[]
{
    new Claim(ClaimTypes.Name, username),
    new Claim(ClaimTypes.NameIdentifier, principal.FindFirst(ClaimTypes.NameIdentifier)?.Value)
}),
                Expires = DateTime.UtcNow.AddHours(1),
                Issuer = "https://localhost:5057",
                Audience = "https://localhost:5057",
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
            };
            var newAccessToken = tokenHandler.CreateToken(newTokenDescriptor);
            var newJwtToken = tokenHandler.WriteToken(newAccessToken);

            var newRefreshToken = GenerateRefreshToken();

            RefreshTokens[username] = newRefreshToken;

            return Ok(new
            {
                token = newJwtToken,
                refreshToken = newRefreshToken
            });
        }

        [HttpPost("logout")]
        public IActionResult Logout([FromBody] TokenApiModel tokenApiModel)
        {
            if (tokenApiModel is null)
                return BadRequest("Invalid request");

            var principal = GetPrincipalFromExpiredToken(tokenApiModel.AccessToken);
            if (principal == null)
                return BadRequest("Invalid token");

            var username = principal.Identity.Name;

            RefreshTokens.TryRemove(username, out _);

            return Ok("Logged out successfully");
        }
        private string GenerateRefreshToken()
        {
            var randomBytes = new byte[64];
            using var rng = RandomNumberGenerator.Create();
            rng.GetBytes(randomBytes);
            return Convert.ToBase64String(randomBytes);
        }

        private ClaimsPrincipal? GetPrincipalFromExpiredToken(string token)
        {
            var tokenValidationParameters = new TokenValidationParameters
            {
                ValidateAudience = true,
                ValidateIssuer = true,
                ValidIssuer = "https://localhost:5057",
                ValidAudience = "https://localhost:5057",
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["JwtSettings:SecretKey"])),
                ValidateLifetime = false
            };

            var tokenHandler = new JwtSecurityTokenHandler();
            try
            {
                var principal = tokenHandler.ValidateToken(token, tokenValidationParameters, out var securityToken);
                if (securityToken is not JwtSecurityToken jwtSecurityToken ||
                    !jwtSecurityToken.Header.Alg.Equals(SecurityAlgorithms.HmacSha256, System.StringComparison.InvariantCultureIgnoreCase))
                {
                    return null;
                }
                return principal;
            }
            catch
            {
                return null;
            }
        }

        [HttpPost("change-password")]
        [Authorize]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest request)
        {
            var username = User.Identity?.Name;
            if (username == null)
                return Unauthorized(new { message = "Unauthorized" });

            var user = await _context.Users.FirstOrDefaultAsync(u => u.username == username);
            if (user == null)
                return NotFound(new { message = "User not found." });

            var currentPasswordCheck = _passwordHasher.VerifyHashedPassword(user, user.password, request.CurrentPassword);
            if (currentPasswordCheck == PasswordVerificationResult.Failed)
                return BadRequest(new { message = "Current password is incorrect." });

            var newPasswordCheck = _passwordHasher.VerifyHashedPassword(user, user.password, request.NewPassword);
            if (newPasswordCheck == PasswordVerificationResult.Success)
                return BadRequest(new { message = "New password cannot be the same as the old password." });

            user.password = _passwordHasher.HashPassword(user, request.NewPassword);
            _context.Users.Update(user);
            await _context.SaveChangesAsync();

            RefreshTokens.TryRemove(user.username, out _);

            return Ok(new { message = "Password changed successfully." });
        }


        [HttpPost("check-username")]
        public async Task<IActionResult> CheckUsername([FromBody] CheckUsernameRequest request)
        {
            if (string.IsNullOrEmpty(request.username))
                return BadRequest(new { message = "Username is required." });

            var userExists = await _context.Users.AnyAsync(u => u.username == request.username);

            if (!userExists)
                return NotFound(new { message = "Username not found." });

            return Ok(new { message = "Username exists." });
        }


        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequest request)
        {
            if (string.IsNullOrEmpty(request.username) || string.IsNullOrEmpty(request.newPassword))
                return BadRequest(new { message = "Username and new password are required." });

            var user = await _context.Users.FirstOrDefaultAsync(u => u.username == request.username);
            if (user == null)
                return NotFound(new { message = "User not found." });

            // Hash the new password
            user.password = _passwordHasher.HashPassword(user, request.newPassword);

            _context.Users.Update(user);
            await _context.SaveChangesAsync();

            // Remove any existing refresh tokens
            RefreshTokens.TryRemove(user.username, out _);

            return Ok(new { message = "Password reset successfully. You can now log in with the new password." });
        }


    }

    public class TokenApiModel
    {
        public string AccessToken { get; set; }
        public string RefreshToken { get; set; }
    }
    public class ChangePasswordRequest
    {
        public string CurrentPassword { get; set; }
        public string NewPassword { get; set; }
    }

    public class CheckUsernameRequest
    {
        public string username { get; set; }
    }

    public class ForgotPasswordRequest
    {
        public string username { get; set; }
        public string newPassword { get; set; }
    }
}
