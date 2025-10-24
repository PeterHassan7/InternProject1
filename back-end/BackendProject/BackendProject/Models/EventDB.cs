namespace BackendProject.Models
{
    public class EventDB
    {
        public int Id { get; set; }
        public string? UserId { get; set; }  // Link to user
        public User? User { get; set; }
        public string Title { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }

        public string? Status { get; set; } = "Pending";
    }
}
