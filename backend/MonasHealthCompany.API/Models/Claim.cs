using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace MonasHealthCompany.API.Models;

public class Claim
{
    [Key]
    public int Id { get; set; }

    [Required]
    [StringLength(50)]
    public string ClaimNumber { get; set; } = string.Empty;

    [Required]
    public int UserId { get; set; }

    public int? ProviderId { get; set; }

    public int? PlanId { get; set; }

    [Required]
    public DateTime ServiceDate { get; set; }

    public DateTime SubmittedDate { get; set; } = DateTime.UtcNow;

    [Required]
    public ClaimType ClaimType { get; set; } = ClaimType.Medical;

    [StringLength(20)]
    public string? DiagnosisCode { get; set; }

    [StringLength(20)]
    public string? ProcedureCode { get; set; }

    [Required]
    [Column(TypeName = "decimal(10,2)")]
    public decimal BilledAmount { get; set; }

    [Column(TypeName = "decimal(10,2)")]
    public decimal? CoveredAmount { get; set; }

    [Column(TypeName = "decimal(10,2)")]
    public decimal? PatientResponsibility { get; set; }

    [Required]
    public ClaimStatus Status { get; set; } = ClaimStatus.Pending;

    public string? StatusReason { get; set; }

    public DateTime? ProcessedDate { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public virtual User User { get; set; } = null!;
    public virtual HealthcareProvider? Provider { get; set; }
    public virtual InsurancePlan? Plan { get; set; }
}

public enum ClaimType
{
    Medical,
    Prescription,
    Dental,
    Vision
}

public enum ClaimStatus
{
    Pending,
    Approved,
    Denied,
    Processing,
    Paid
}
