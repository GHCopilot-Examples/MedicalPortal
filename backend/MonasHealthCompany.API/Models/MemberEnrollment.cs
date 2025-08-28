using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace MonasHealthCompany.API.Models;

public class MemberEnrollment
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int UserId { get; set; }

    [Required]
    public int PlanId { get; set; }

    [Required]
    public DateTime EnrollmentDate { get; set; }

    [Required]
    public DateTime EffectiveDate { get; set; }

    public DateTime? TerminationDate { get; set; }

    [Required]
    public EnrollmentStatus Status { get; set; } = EnrollmentStatus.Active;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public virtual User User { get; set; } = null!;
    public virtual InsurancePlan Plan { get; set; } = null!;
}

public enum EnrollmentStatus
{
    Active,
    Terminated,
    Pending
}
