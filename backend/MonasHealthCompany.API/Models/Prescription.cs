using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace MonasHealthCompany.API.Models;

public class Prescription
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int UserId { get; set; }

    public int? ProviderId { get; set; }

    [Required]
    [StringLength(255)]
    public string MedicationName { get; set; } = string.Empty;

    [StringLength(100)]
    public string? Dosage { get; set; }

    public int? Quantity { get; set; }

    public int RefillsRemaining { get; set; } = 0;

    [Required]
    public DateTime PrescribedDate { get; set; }

    public DateTime? FilledDate { get; set; }

    [StringLength(255)]
    public string? PharmacyName { get; set; }

    [Column(TypeName = "decimal(8,2)")]
    public decimal? Cost { get; set; }

    [Column(TypeName = "decimal(8,2)")]
    public decimal? Copay { get; set; }

    [Required]
    public PrescriptionStatus Status { get; set; } = PrescriptionStatus.Active;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public virtual User User { get; set; } = null!;
    public virtual HealthcareProvider? Provider { get; set; }
}

public enum PrescriptionStatus
{
    Active,
    Expired,
    Discontinued
}
