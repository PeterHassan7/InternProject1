using BackendProject.Models;
using Microsoft.EntityFrameworkCore;
using System.Data;

namespace BackendProject.Data
{
    public class AppDBContext : DbContext
    {
        static AppDBContext()
        {
            AppContext.SetSwitch("Npgsql.EnableLegacyTimestampBehavior", true);
        }
        public AppDBContext(DbContextOptions<AppDBContext> options) : base(options) { }

        public DbSet<User> Users { get; set; }
        public DbSet<EventDB> Events { get; set; }

        public DbSet<UserRole> UserRole { get; set; }
        public DbSet<Role> Roles { get; set; }

        public DbSet<Permission> Permissions { get; set; }
        public DbSet<RolePermission> RolePermissions { get; set; }

        public DbSet<UserProfilePic> UserProfilePics { get; set; }
       // public DbSet<GoogleToken> GoogleTokens { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<User>().ToTable("users");  // force lowercase table name
           // modelBuilder.Entity<GoogleToken>().ToTable("google_tokens");
           modelBuilder.Entity<EventDB>().ToTable("events");

            modelBuilder.Entity<UserRole>()
    .HasOne(ur => ur.User)
    .WithOne(u => u.UserRole) // one-to-one
    .HasForeignKey<UserRole>(ur => ur.UserId)
    .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<UserRole>()
                .HasOne(ur => ur.Role)
                .WithMany()                 // role can be assigned to multiple users
                .HasForeignKey(ur => ur.RoleId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<RolePermission>().HasOne(rp => rp.Role).WithMany(r => r.RolePermissions).HasForeignKey(rp => rp.RoleId);
            modelBuilder.Entity<RolePermission>().HasOne(rp => rp.Permission).WithMany(p => p.RolePermissions).HasForeignKey(rp => rp.PermissionId);
            modelBuilder.Entity<RolePermission>().HasKey(rp => new { rp.RoleId, rp.PermissionId });

            modelBuilder.Entity<UserProfilePic>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.FileName).IsRequired();
                entity.Property(e => e.UserId).IsRequired();
                entity.Property(e => e.UploadedAt).HasDefaultValueSql("CURRENT_TIMESTAMP");

                entity.HasOne(e => e.User)
                      .WithMany() // no collection needed
                      .HasForeignKey(e => e.UserId)
                      .IsRequired()
                      .OnDelete(DeleteBehavior.Cascade);

                entity.HasIndex(e => e.UserId).IsUnique(); // ensures only 1 pic per user
            });




            modelBuilder.Entity<Role>().HasData(
    new Role { Id = 1, Name = "Admin" },
    new Role { Id = 2, Name = "Staff" },
    new Role { Id = 3, Name = "EventModerator" },
    new Role { Id = 4, Name = "Viewer" }
);

            modelBuilder.Entity<Permission>().HasData(
    new Permission { Id = 1, Name = "CreateEvent" },
    new Permission { Id = 2, Name = "EditEvent" },
    new Permission { Id = 3, Name = "DeleteEvent" },
    new Permission { Id = 4, Name = "ApproveEvent" },       // approve/reject
    new Permission { Id = 5, Name = "ViewAllEvents" },
    new Permission { Id = 6, Name = "ViewStaffEvents" },
    new Permission { Id = 7, Name = "ViewAcceptedEvents" }
);


            modelBuilder.Entity<RolePermission>().HasData(
    // Admin: all permissions
    new RolePermission { RoleId = 1, PermissionId = 1 }, // create
    new RolePermission { RoleId = 1, PermissionId = 2 }, // edit
    new RolePermission { RoleId = 1, PermissionId = 3 }, // delete
    new RolePermission { RoleId = 1, PermissionId = 4 }, // approve/reject
    new RolePermission { RoleId = 1, PermissionId = 5 }, // view all
    new RolePermission { RoleId = 1, PermissionId = 6 }, // view staff
    new RolePermission { RoleId = 1, PermissionId = 7 }, // view accepted

    // Staff: create/edit own, view accepted
    new RolePermission { RoleId = 2, PermissionId = 1 },
    new RolePermission { RoleId = 2, PermissionId = 2 },
    new RolePermission { RoleId = 2, PermissionId = 6 },

    // EventApprover: approve/reject staff events, view staff
    new RolePermission { RoleId = 3, PermissionId = 4 },
    new RolePermission { RoleId = 3, PermissionId = 6 },

    // Viewer: view accepted events only
    new RolePermission { RoleId = 4, PermissionId = 7 }
);

          modelBuilder.Entity<UserRole>().HasData(
              new UserRole { Id = 1, UserId = "f6ac7f11-e6e4-47b3-9abb-e35c6ece7df9", RoleId=1 }
              );
        }
    }
}
