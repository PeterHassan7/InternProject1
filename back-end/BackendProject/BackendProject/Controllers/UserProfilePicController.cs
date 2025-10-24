using BackendProject.Data;
using BackendProject.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace BackendProject.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ProfileController : ControllerBase
    {
        private readonly AppDBContext _context;
        private readonly IWebHostEnvironment _env;

        public ProfileController(AppDBContext context, IWebHostEnvironment env)
        {
            _context = context;
            _env = env;
        }

        [HttpPost("upload")]
        public async Task<IActionResult> UploadProfilePic([FromForm] IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest("No file uploaded.");

            var allowedExtensions = new[] { ".jpg", ".jpeg", ".png" };
            var ext = Path.GetExtension(file.FileName).ToLower();
            if (!allowedExtensions.Contains(ext))
                return BadRequest("Only JPG, JPEG, PNG files are allowed.");

            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? User.FindFirst("sub")?.Value;
            if (userId == null)
                return Unauthorized();

            var fileName = $"{Guid.NewGuid()}{ext}";
            var savePath = Path.Combine(_env.WebRootPath ?? "wwwroot", "profilepics", fileName);

            Directory.CreateDirectory(Path.GetDirectoryName(savePath)!);

            using (var stream = new FileStream(savePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }
            var existingPic = await _context.UserProfilePics.FirstOrDefaultAsync(p => p.UserId == userId);
            if (existingPic != null)
            {
                var oldPath = Path.Combine(_env.WebRootPath ?? "wwwroot", "profilepics", existingPic.FileName);
                if (System.IO.File.Exists(oldPath))
                    System.IO.File.Delete(oldPath);

                existingPic.FileName = fileName;
                existingPic.UploadedAt = DateTime.UtcNow;
                _context.UserProfilePics.Update(existingPic);
            }
            else
            {
                var newPic = new UserProfilePic
                {
                    UserId = userId,
                    FileName = fileName,
                    UploadedAt = DateTime.UtcNow
                };
                await _context.UserProfilePics.AddAsync(newPic);
            }

            await _context.SaveChangesAsync();

            var fileUrl = $"/profilepics/{fileName}";
            return Ok(new { message = "Profile pic uploaded.", fileName, fileUrl });
        }

        [HttpGet("me")]
        public async Task<IActionResult> GetMyProfilePic()
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? User.FindFirst("sub")?.Value;
            if (userId == null)
                return Unauthorized();

            var profilePic = await _context.UserProfilePics.FirstOrDefaultAsync(p => p.UserId == userId);
            if (profilePic == null)
                return Ok(new { fileUrl = (string?)null });

            var fileUrl = $"/profilepics/{profilePic.FileName}";
            return Ok(new { fileUrl });
        }
    }
}
