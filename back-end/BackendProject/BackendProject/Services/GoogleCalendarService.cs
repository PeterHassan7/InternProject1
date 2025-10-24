/* using BackendProject.Data;
using BackendProject.Models;
using Google.Apis.Auth.OAuth2;
using Google.Apis.Auth.OAuth2.Flows;
using Google.Apis.Auth.OAuth2.Responses;
using Google.Apis.Calendar.v3;
using Google.Apis.Calendar.v3.Data;
using Google.Apis.Services;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace BackendProject.Services
{
    public class GoogleCalendarService
    {
        private readonly AppDBContext _context;
        private readonly string _clientId;
        private readonly string _clientSecret;

        public GoogleCalendarService(AppDBContext context, Microsoft.Extensions.Configuration.IConfiguration config)
        {
            _context = context;
            _clientId = config["Google:ClientId"];
            _clientSecret = config["Google:ClientSecret"];
        }

        public async Task<CalendarService> GetCalendarServiceForUserAsync(string userId)
        {
            var token = await _context.GoogleTokens.FirstOrDefaultAsync(t => t.UserId == userId);
            if (token == null) throw new Exception("Google token not found for user.");

            var tokenResponse = new TokenResponse
            {
                AccessToken = token.AccessToken,
                RefreshToken = token.RefreshToken,
                ExpiresInSeconds = (long)(token.ExpiresAt - DateTime.UtcNow).TotalSeconds
            };

            var credential = new UserCredential(
                new GoogleAuthorizationCodeFlow(new GoogleAuthorizationCodeFlow.Initializer
                {
                    ClientSecrets = new ClientSecrets
                    {
                        ClientId = _clientId,
                        ClientSecret = _clientSecret
                    }
                }),
                userId,
                tokenResponse
            );

            return new CalendarService(new BaseClientService.Initializer()
            {
                HttpClientInitializer = credential,
                ApplicationName = "Internship Calendar Integration"
            });
        }

        public async Task<IList<Event>> GetUpcomingEventsAsync(string userId)
        {
            var calendarService = await GetCalendarServiceForUserAsync(userId);

            var request = calendarService.Events.List("primary");
            request.TimeMinDateTimeOffset = DateTime.UtcNow;
            request.ShowDeleted = false;
            request.SingleEvents = true;
            request.MaxResults = 10;
            request.OrderBy = EventsResource.ListRequest.OrderByEnum.StartTime;

            Events events = await request.ExecuteAsync();

            return events.Items ?? new List<Event>();
        }

        DateTime? ParseDateTime(string date, string time)
        {
            if (string.IsNullOrEmpty(time))
                return DateTime.Parse(date);

            return DateTime.Parse($"{date}T{time}");
        }

        public async Task<Event> CreateEventAsync(string userId, EventCreationRequest request)
        {
            var calendarService = await GetCalendarServiceForUserAsync(userId);

            var startDateTime = ParseDateTime(request.StartDate, request.StartTime);
            var endDateTime = ParseDateTime(request.EndDate ?? request.StartDate, request.EndTime);

            var newEvent = new Event
            {
                Summary = request.Summary,
                Start = new EventDateTime(),
                End = new EventDateTime()
            };

         
            if (!string.IsNullOrEmpty(request.StartTime))
            {
                newEvent.Start.DateTimeDateTimeOffset = startDateTime;
                newEvent.End.DateTimeDateTimeOffset = endDateTime;
            }
            else
            {
            
                newEvent.Start.Date = request.StartDate;
                newEvent.End.Date = request.EndDate ?? request.StartDate;
            }

            var createdEvent = await calendarService.Events.Insert(newEvent, "primary").ExecuteAsync();
            return createdEvent;
        }


        public async Task<Event> UpdateEventAsync(string userId, string eventId, Event updatedEvent)
        {
            var calendarService = await GetCalendarServiceForUserAsync(userId);
            var updated = await calendarService.Events.Update(updatedEvent, "primary", eventId).ExecuteAsync();
            return updated;
        }

        public async Task DeleteEventAsync(string userId, string eventId)
        {
            var calendarService = await GetCalendarServiceForUserAsync(userId);
            await calendarService.Events.Delete("primary", eventId).ExecuteAsync();
        }
    }
}

*/