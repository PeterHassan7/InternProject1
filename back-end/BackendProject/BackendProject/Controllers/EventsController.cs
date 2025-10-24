using BackendProject.Data;
using BackendProject.Models;
using BackendProject.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using System.Text.Json;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class EventsController : ControllerBase
{
    private readonly AppDBContext _context;
    private readonly RoleService _roleService;

    public EventsController(AppDBContext context , RoleService roleService)
    {
        _context = context;
        _roleService = roleService;
    }

    private string? GetCurrentUserId()
    {
        var idClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return idClaim;
    }

    private List<string> GetCurrentUserPermissions()
    {
        var userId = GetCurrentUserId();
        return userId != null ? _roleService.GetUserPermissions(userId) : new List<string>();
    }

    // Create event - only Admin or Staff
    [HttpPost]
    public async Task<IActionResult> CreateEvent([FromBody] EventDB newEvent)
    {
        var userId = GetCurrentUserId();
        Console.WriteLine($"Current user ID: {userId}");
        if (userId == null) return Unauthorized();

        var perms = GetCurrentUserPermissions();
        Console.WriteLine($"Permissions: {string.Join(", ", perms)}");
        if (!perms.Contains("CreateEvent"))
            return Forbid();

        newEvent.UserId = userId;
        _context.Events.Add(newEvent);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetEvents), new { id = newEvent.Id }, newEvent);
    }

    // Everyone gets their own events except admin sees all
    [HttpGet]
    public async Task<IActionResult> GetEvents()
    {
        var userId = GetCurrentUserId();
        if (userId == null) return Unauthorized();

        var perms = GetCurrentUserPermissions();
        List<EventDB> events = new();

        if (perms.Contains("ViewAllEvents"))
        {
            events = await _context.Events
                .Include(e => e.User)
                .ToListAsync();
        }
        else if (perms.Contains("ViewStaffEvents"))
        {
            Console.WriteLine("Current userId: " + userId);

            events = await _context.Events
                .Include(e => e.User)
                .Where(e => e.UserId == userId)
                .ToListAsync();

            Console.WriteLine("Events for this user:");
            foreach (var ev in events)
            {
                Console.WriteLine($"{ev.Id} | {ev.UserId} | {ev.Status}");
            }
        }
        else if (perms.Contains("ViewAcceptedEvents"))
        {
            events = await _context.Events
                .Include(e => e.User)
                .Where(e => e.Status == "Accepted")
                .ToListAsync();
        }
        else
        {
            events = await _context.Events
                .Include(e => e.User)
                .Where(e => e.UserId == userId)
                .ToListAsync();
        }

        // Map events to include the creator's username
        var result = events.Select(e => new
        {
            e.Id,
            e.Title,
            e.StartDate,
            e.EndDate,
            e.Status,
            CreatedBy = e.User.username
        }).ToList();

        return Ok(result);
    }




    // Update event (no restriction)
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateEvent(int id, [FromBody] EventDB updatedEvent)
    {
        var ev = await _context.Events.FirstOrDefaultAsync(e => e.Id == id);
        if (ev == null) return NotFound();

        var userId = GetCurrentUserId();
        var perms = GetCurrentUserPermissions();

        if (!perms.Contains("EditEvent") || (ev.UserId != userId && !perms.Contains("EditEvent")))
            return Forbid();

        ev.Title = updatedEvent.Title;
        ev.StartDate = updatedEvent.StartDate;
        ev.EndDate = updatedEvent.EndDate;

        await _context.SaveChangesAsync();
        return NoContent();
    }

    // Delete event (no restriction)
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteEvent(int id)
    {
        var ev = await _context.Events.FirstOrDefaultAsync(e => e.Id == id);
        if (ev == null) return NotFound();

        var perms = GetCurrentUserPermissions();
        if (!perms.Contains("DeleteEvent"))
            return Forbid();

        _context.Events.Remove(ev);
        await _context.SaveChangesAsync();
        return NoContent();
    }


    [HttpPut("{id}/status")]
    public async Task<IActionResult> UpdateEventStatus(int id, [FromBody] JsonElement patch)
    {
        var ev = await _context.Events.FirstOrDefaultAsync(e => e.Id == id);
        if (ev == null) return NotFound();

        var perms = GetCurrentUserPermissions();

        if (!perms.Contains("ApproveEvent"))
            return Forbid();

        if (patch.TryGetProperty("status", out var statusProp) && !string.IsNullOrEmpty(statusProp.GetString()))
            ev.Status = statusProp.GetString();

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpGet("accepted")]
    [Authorize(Roles = "Viewer")]
    public async Task<IActionResult> GetAcceptedEvents()
    {
        var acceptedEvents = await _context.Events
            .Where(e => e.Status == "Accepted")
            .Select(e => new
            {
                e.Title,
                e.StartDate,
                e.EndDate,
                e.Status
            })
            .ToListAsync();

        return Ok(acceptedEvents);
    }



    public class EventStatusUpdate
    {
        public string Status { get; set; } = string.Empty;
    }
}
