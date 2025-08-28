using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace MonasHealthCompany.API.Models;

public class HealthcareProvider
{
    [Key]
    public int Id { get; set; }

    [Required]
    [StringLength(20)]
    public string Npi { get; set; } = string.Empty;

    [Required]
    [StringLength(255)]
    public string Name { get; set; } = string.Empty;

    [StringLength(100)]
    public string? Specialty { get; set; }

    [StringLength(255)]
    public string? PracticeName { get; set; }

    public string? Address { get; set; }

    [StringLength(100)]
    public string? City { get; set; }

    [StringLength(50)]
    public string? State { get; set; }

    [StringLength(10)]
    public string? ZipCode { get; set; }

    [StringLength(20)]
    public string? Phone { get; set; }

    [EmailAddress]
    [StringLength(255)]
    public string? Email { get; set; }

    [Required]
    public NetworkStatus NetworkStatus { get; set; } = NetworkStatus.InNetwork;

    public bool AcceptingPatients { get; set; } = true;

    [Column(TypeName = "decimal(3,2)")]
    public decimal? Rating { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public virtual ICollection<Claim> Claims { get; set; } = new List<Claim>();
    public virtual ICollection<Prescription> Prescriptions { get; set; } = new List<Prescription>();
    public virtual ICollection<Appointment> Appointments { get; set; } = new List<Appointment>();

    [NotMapped]
    public string FullAddress => $"{Address}, {City}, {State} {ZipCode}";
}

public enum NetworkStatus
{
    InNetwork,
    OutOfNetwork
}
