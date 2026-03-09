using Microsoft.EntityFrameworkCore;
using PGManagement.API.Models;

namespace PGManagement.API.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }
    
    public DbSet<Organization> Organizations { get; set; }
    public DbSet<Role> Roles { get; set; }
    public DbSet<User> Users { get; set; }
    public DbSet<Property> Properties { get; set; }
    public DbSet<Room> Rooms { get; set; }
    public DbSet<Tenant> Tenants { get; set; }
    
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        
        // Seed Roles
        modelBuilder.Entity<Role>().HasData(
            new Role { Id = 1, Name = RoleNames.SuperAdmin, Description = "Platform Super Administrator" },
            new Role { Id = 2, Name = RoleNames.PGOwner, Description = "PG Owner/Admin" },
            new Role { Id = 3, Name = RoleNames.Staff, Description = "Staff/Manager" },
            new Role { Id = 4, Name = RoleNames.Tenant, Description = "Tenant/Resident" }
        );
        
        // Configure relationships
        modelBuilder.Entity<User>()
            .HasOne(u => u.Role)
            .WithMany(r => r.Users)
            .HasForeignKey(u => u.RoleId)
            .OnDelete(DeleteBehavior.Restrict);
            
        modelBuilder.Entity<User>()
            .HasOne(u => u.Organization)
            .WithMany(o => o.Users)
            .HasForeignKey(u => u.OrganizationId)
            .OnDelete(DeleteBehavior.Restrict);
            
        modelBuilder.Entity<Property>()
            .HasOne(p => p.Organization)
            .WithMany(o => o.Properties)
            .HasForeignKey(p => p.OrganizationId)
            .OnDelete(DeleteBehavior.Restrict);
            
        modelBuilder.Entity<Room>()
            .HasOne(r => r.Property)
            .WithMany(p => p.Rooms)
            .HasForeignKey(r => r.PropertyId)
            .OnDelete(DeleteBehavior.Restrict);
            
        modelBuilder.Entity<Tenant>()
            .HasOne(t => t.Room)
            .WithMany(r => r.Tenants)
            .HasForeignKey(t => t.RoomId)
            .OnDelete(DeleteBehavior.SetNull);
        
        // Indexes for performance
        modelBuilder.Entity<User>()
            .HasIndex(u => u.Email)
            .IsUnique();
            
        modelBuilder.Entity<Organization>()
            .HasIndex(o => o.ContactEmail);
    }
}
