using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace MonasHealthCompany.API.Models;

public class InsurancePlan
{
    [Key]
    public int Id { get; set; }

    [Required]
    [StringLength(255)]
    public string PlanName { get; set; } = string.Empty;

    [Required]
    [StringLength(50)]
    public string PlanCode { get; set; } = string.Empty;

    public string? Description { get; set; }

    [Column(TypeName = "decimal(10,2)")]
    public decimal? MonthlyPremium { get; set; }

    [Column(TypeName = "decimal(10,2)")]
    public decimal? Deductible { get; set; }

    [Column(TypeName = "decimal(10,2)")]
    public decimal? OutOfPocketMax { get; set; }

    [Required]
    public NetworkType NetworkType { get; set; } = NetworkType.PPO;

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public virtual ICollection<Claim> Claims { get; set; } = new List<Claim>();
    public virtual ICollection<MemberEnrollment> MemberEnrollments { get; set; } = new List<MemberEnrollment>();
}

public enum NetworkType
{
    HMO,
    PPO,
    EPO,
    POS
}
