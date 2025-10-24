/* using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using BackendProject.Data;
using BackendProject.Models;
using BackendProject.Services;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Google.Apis.Calendar.v3.Data;

namespace BackendProject.Controllers
{
    [ApiController]
    [Route("api/auth/google")]
    [Authorize]
    public class GoogleAuthController : ControllerBase
    {
        private readonly IConfiguration _config;
        private readonly AppDBContext _context;
        private readonly GoogleCalendarService _calendarService;

        public GoogleAuthController(IConfiguration config, AppDBContext context, GoogleCalendarService calendarService)
        {
            _config = config;
            _context = context;
            _calendarService = calendarService;
        }

        private static Dictionary<string, string> _oauthStates = new();

        [Authorize]
        [HttpGet("start")]
        public IActionResult Start()
        {
            var username = User.Identity?.Name;
            if (string.IsNullOrEmpty(username))
                return Unauthorized(new { message = "User not authenticated" });

            var state = Guid.NewGuid().ToString();
            _oauthStates[state] = username;

            var clientId = _config["Google:ClientId"];
            var redirectUri = _config["Google:RedirectUri"];
            var scope = "openid email https://www.googleapis.com/auth/calendar.events";

            var authUrl = "https://accounts.google.com/o/oauth2/v2/auth" +
                $"?client_id={Uri.EscapeDataString(clientId)}" +
                $"&redirect_uri={Uri.EscapeDataString(redirectUri)}" +
                $"&response_type=code" +
                $"&scope={Uri.EscapeDataString(scope)}" +
                $"&state={Uri.EscapeDataString(state)}" +
                "&access_type=offline" +
                "&prompt=consent";

            return Ok(new { authUrl });
        }




        [AllowAnonymous]
        [HttpGet("callback")]
        public async Task<IActionResult> Callback(string code, string state)
        {
            if (string.IsNullOrEmpty(code) || string.IsNullOrEmpty(state))
                return BadRequest(new { message = "Missing code or state" });

            if (!_oauthStates.TryGetValue(state, out var username))
                return BadRequest(new { message = "Invalid state" });

            _oauthStates.Remove(state);

            var clientId = _config["Google:ClientId"];
            var clientSecret = _config["Google:ClientSecret"];
            var redirectUri = _config["Google:RedirectUri"];

            var values = new Dictionary<string, string>
    {
        { "code", code },
        { "client_id", clientId },
        { "client_secret", clientSecret },
        { "redirect_uri", redirectUri },
        { "grant_type", "authorization_code" }
    };

            using var http = new HttpClient();
            var response = await http.PostAsync("https://oauth2.googleapis.com/token", new FormUrlEncodedContent(values));
            if (!response.IsSuccessStatusCode)
                return BadRequest(new { message = "Token exchange failed" });

            var json = await response.Content.ReadAsStringAsync();
            using var doc = JsonDocument.Parse(json);
            var root = doc.RootElement;

            var accessToken = root.GetProperty("access_token").GetString();
            var refreshToken = root.TryGetProperty("refresh_token", out var rt) ? rt.GetString() : null;
            var expiresIn = root.GetProperty("expires_in").GetInt32();

            var token = await _context.GoogleTokens.FirstOrDefaultAsync(t => t.UserId == username);
            if (token == null)
            {
                token = new GoogleToken
                {
                    UserId = username,
                    AccessToken = accessToken,
                    RefreshToken = refreshToken,
                    ExpiresAt = DateTime.UtcNow.AddSeconds(expiresIn)
                };
                _context.GoogleTokens.Add(token);
            }
            else
            {
                token.AccessToken = accessToken;
                if (!string.IsNullOrEmpty(refreshToken))
                    token.RefreshToken = refreshToken;
                token.ExpiresAt = DateTime.UtcNow.AddSeconds(expiresIn);
            }

            await _context.SaveChangesAsync();
            return Redirect("http://localhost:3000/calendar?linked=true");
        }


        [HttpGet("events")]
        public async Task<IActionResult> GetUpcomingEvents()
        {
            var username = User.Identity?.Name;
            if (string.IsNullOrEmpty(username))
                return Unauthorized(new { message = "User not authenticated" });

            var token = await _context.GoogleTokens.FirstOrDefaultAsync(t => t.UserId == username);
            if (token == null)
                return BadRequest(new { message = "Google tokens not found for user. Please authenticate first." });

            try
            {
                var events = await _calendarService.GetUpcomingEventsAsync(username);
                return Ok(events);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to fetch events.", detail = ex.Message });
            }
        }

        [HttpPost("events")]
        public async Task<IActionResult> CreateEvent([FromBody] EventCreationRequest request)
        {
            var username = User.Identity?.Name;
            if (string.IsNullOrEmpty(username))
                return Unauthorized(new { message = "User not authenticated" });

            if (request == null || string.IsNullOrEmpty(request.Summary) || string.IsNullOrEmpty(request.StartDate))
                return BadRequest(new { message = "Invalid event data" });

            var token = await _context.GoogleTokens.FirstOrDefaultAsync(t => t.UserId == username);
            if (token == null)
                return BadRequest(new { message = "Google tokens not found for user. Please authenticate first." });

            try
            {
                var createdEvent = await _calendarService.CreateEventAsync(username, request);
                return Ok(createdEvent);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to create event.", detail = ex.Message });
            }
        }




        [HttpPut("events/{eventId}")]
        public async Task<IActionResult> UpdateEvent(string eventId, [FromBody] Event updatedEvent)
        {
            var username = User.Identity?.Name;
            if (string.IsNullOrEmpty(username))
                return Unauthorized("User not authenticated");

            var eventResult = await _calendarService.UpdateEventAsync(username, eventId, updatedEvent);
            return Ok(eventResult);
        }

        [HttpDelete("events/{eventId}")]
        public async Task<IActionResult> DeleteEvent(string eventId)
        {
            var username = User.Identity?.Name;
            if (string.IsNullOrEmpty(username))
                return Unauthorized("User not authenticated");

            await _calendarService.DeleteEventAsync(username, eventId);
            return NoContent();
        }
    }
}

*/
