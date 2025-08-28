using Microsoft.EntityFrameworkCore;
using MonasHealthCompany.API.Models;

namespace MonasHealthCompany.API.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<User> Users { get; set; }
    public DbSet<Claim> Claims { get; set; }
    public DbSet<HealthcareProvider> HealthcareProviders { get; set; }
    public DbSet<InsurancePlan> InsurancePlans { get; set; }
    public DbSet<MemberEnrollment> MemberEnrollments { get; set; }
    public DbSet<Prescription> Prescriptions { get; set; }
    public DbSet<Appointment> Appointments { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Configure table names to match existing database
        modelBuilder.Entity<User>().ToTable("users");
        modelBuilder.Entity<Claim>().ToTable("claims");
        modelBuilder.Entity<HealthcareProvider>().ToTable("healthcare_providers");
        modelBuilder.Entity<InsurancePlan>().ToTable("insurance_plans");
        modelBuilder.Entity<MemberEnrollment>().ToTable("member_enrollments");
        modelBuilder.Entity<Prescription>().ToTable("prescriptions");
        modelBuilder.Entity<Appointment>().ToTable("appointments");

        // Configure column names to match database schema
        modelBuilder.Entity<User>(entity =>
        {
            entity.Property(e => e.Email).HasColumnName("email");
            entity.Property(e => e.PasswordHash).HasColumnName("password_hash");
            entity.Property(e => e.FirstName).HasColumnName("first_name");
            entity.Property(e => e.LastName).HasColumnName("last_name");
            entity.Property(e => e.MemberId).HasColumnName("member_id");
            entity.Property(e => e.Phone).HasColumnName("phone");
            entity.Property(e => e.DateOfBirth).HasColumnName("date_of_birth");
            entity.Property(e => e.Address).HasColumnName("address");
            entity.Property(e => e.Role).HasColumnName("role")
                .HasConversion(
                    v => v.ToString().ToLower(),
                    v => (UserRole)Enum.Parse(typeof(UserRole), v, true));
            entity.Property(e => e.IsActive).HasColumnName("is_active");
            entity.Property(e => e.CreatedAt).HasColumnName("created_at");
            entity.Property(e => e.UpdatedAt).HasColumnName("updated_at");

            entity.HasIndex(e => e.Email).IsUnique();
            entity.HasIndex(e => e.MemberId).IsUnique();
        });

        modelBuilder.Entity<Claim>(entity =>
        {
            entity.Property(e => e.ClaimNumber).HasColumnName("claim_number");
            entity.Property(e => e.UserId).HasColumnName("user_id");
            entity.Property(e => e.ProviderId).HasColumnName("provider_id");
            entity.Property(e => e.PlanId).HasColumnName("plan_id");
            entity.Property(e => e.ServiceDate).HasColumnName("service_date");
            entity.Property(e => e.SubmittedDate).HasColumnName("submitted_date");
            entity.Property(e => e.ClaimType).HasColumnName("claim_type")
                .HasConversion(
                    v => v.ToString().ToLower(),
                    v => (ClaimType)Enum.Parse(typeof(ClaimType), v, true));
            entity.Property(e => e.DiagnosisCode).HasColumnName("diagnosis_code");
            entity.Property(e => e.ProcedureCode).HasColumnName("procedure_code");
            entity.Property(e => e.BilledAmount).HasColumnName("billed_amount");
            entity.Property(e => e.CoveredAmount).HasColumnName("covered_amount");
            entity.Property(e => e.PatientResponsibility).HasColumnName("patient_responsibility");
            entity.Property(e => e.Status).HasColumnName("status")
                .HasConversion(
                    v => v.ToString().ToLower(),
                    v => (ClaimStatus)Enum.Parse(typeof(ClaimStatus), v, true));
            entity.Property(e => e.StatusReason).HasColumnName("status_reason");
            entity.Property(e => e.ProcessedDate).HasColumnName("processed_date");
            entity.Property(e => e.CreatedAt).HasColumnName("created_at");
            entity.Property(e => e.UpdatedAt).HasColumnName("updated_at");

            entity.HasIndex(e => e.ClaimNumber).IsUnique();
            entity.HasIndex(e => e.UserId);
            entity.HasIndex(e => e.Status);
            entity.HasIndex(e => e.ServiceDate);
        });

        modelBuilder.Entity<HealthcareProvider>(entity =>
        {
            entity.Property(e => e.Npi).HasColumnName("npi");
            entity.Property(e => e.Name).HasColumnName("name");
            entity.Property(e => e.Specialty).HasColumnName("specialty");
            entity.Property(e => e.PracticeName).HasColumnName("practice_name");
            entity.Property(e => e.Address).HasColumnName("address");
            entity.Property(e => e.City).HasColumnName("city");
            entity.Property(e => e.State).HasColumnName("state");
            entity.Property(e => e.ZipCode).HasColumnName("zip_code");
            entity.Property(e => e.Phone).HasColumnName("phone");
            entity.Property(e => e.Email).HasColumnName("email");
            entity.Property(e => e.NetworkStatus).HasColumnName("network_status")
                .HasConversion(
                    v => v.ToString().ToLower().Replace("network", "-network"),
                    v => (NetworkStatus)Enum.Parse(typeof(NetworkStatus), v.Replace("-", ""), true));
            entity.Property(e => e.AcceptingPatients).HasColumnName("accepting_patients");
            entity.Property(e => e.Rating).HasColumnName("rating");
            entity.Property(e => e.CreatedAt).HasColumnName("created_at");
            entity.Property(e => e.UpdatedAt).HasColumnName("updated_at");

            entity.HasIndex(e => e.Npi).IsUnique();
            entity.HasIndex(e => e.Specialty);
            entity.HasIndex(e => e.City);
        });

        modelBuilder.Entity<InsurancePlan>(entity =>
        {
            entity.Property(e => e.PlanName).HasColumnName("plan_name");
            entity.Property(e => e.PlanCode).HasColumnName("plan_code");
            entity.Property(e => e.Description).HasColumnName("description");
            entity.Property(e => e.MonthlyPremium).HasColumnName("monthly_premium");
            entity.Property(e => e.Deductible).HasColumnName("deductible");
            entity.Property(e => e.OutOfPocketMax).HasColumnName("out_of_pocket_max");
            entity.Property(e => e.NetworkType).HasColumnName("network_type")
                .HasConversion(
                    v => v.ToString(),
                    v => (NetworkType)Enum.Parse(typeof(NetworkType), v, true));
            entity.Property(e => e.IsActive).HasColumnName("is_active");
            entity.Property(e => e.CreatedAt).HasColumnName("created_at");

            entity.HasIndex(e => e.PlanCode).IsUnique();
        });

        modelBuilder.Entity<MemberEnrollment>(entity =>
        {
            entity.Property(e => e.UserId).HasColumnName("user_id");
            entity.Property(e => e.PlanId).HasColumnName("plan_id");
            entity.Property(e => e.EnrollmentDate).HasColumnName("enrollment_date");
            entity.Property(e => e.EffectiveDate).HasColumnName("effective_date");
            entity.Property(e => e.TerminationDate).HasColumnName("termination_date");
            entity.Property(e => e.Status).HasColumnName("status")
                .HasConversion(
                    v => v.ToString().ToLower(),
                    v => (EnrollmentStatus)Enum.Parse(typeof(EnrollmentStatus), v, true));
            entity.Property(e => e.CreatedAt).HasColumnName("created_at");
        });

        modelBuilder.Entity<Prescription>(entity =>
        {
            entity.Property(e => e.UserId).HasColumnName("user_id");
            entity.Property(e => e.ProviderId).HasColumnName("provider_id");
            entity.Property(e => e.MedicationName).HasColumnName("medication_name");
            entity.Property(e => e.Dosage).HasColumnName("dosage");
            entity.Property(e => e.Quantity).HasColumnName("quantity");
            entity.Property(e => e.RefillsRemaining).HasColumnName("refills_remaining");
            entity.Property(e => e.PrescribedDate).HasColumnName("prescribed_date");
            entity.Property(e => e.FilledDate).HasColumnName("filled_date");
            entity.Property(e => e.PharmacyName).HasColumnName("pharmacy_name");
            entity.Property(e => e.Cost).HasColumnName("cost");
            entity.Property(e => e.Copay).HasColumnName("copay");
            entity.Property(e => e.Status).HasColumnName("status")
                .HasConversion(
                    v => v.ToString().ToLower(),
                    v => (PrescriptionStatus)Enum.Parse(typeof(PrescriptionStatus), v, true));
            entity.Property(e => e.CreatedAt).HasColumnName("created_at");
        });

        modelBuilder.Entity<Appointment>(entity =>
        {
            entity.Property(e => e.UserId).HasColumnName("user_id");
            entity.Property(e => e.ProviderId).HasColumnName("provider_id");
            entity.Property(e => e.AppointmentDate).HasColumnName("appointment_date");
            entity.Property(e => e.DurationMinutes).HasColumnName("duration_minutes");
            entity.Property(e => e.AppointmentType).HasColumnName("appointment_type");
            entity.Property(e => e.Reason).HasColumnName("reason");
            entity.Property(e => e.Status).HasColumnName("status")
                .HasConversion(
                    v => v.ToString().ToLower().Replace("noshow", "no-show"),
                    v => (AppointmentStatus)Enum.Parse(typeof(AppointmentStatus), v.Replace("-", ""), true));
            entity.Property(e => e.Notes).HasColumnName("notes");
            entity.Property(e => e.CreatedAt).HasColumnName("created_at");
            entity.Property(e => e.UpdatedAt).HasColumnName("updated_at");

            entity.HasIndex(e => e.AppointmentDate);
            entity.HasIndex(e => e.UserId);
        });

        // Configure relationships
        modelBuilder.Entity<Claim>()
            .HasOne(c => c.User)
            .WithMany(u => u.Claims)
            .HasForeignKey(c => c.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Claim>()
            .HasOne(c => c.Provider)
            .WithMany(p => p.Claims)
            .HasForeignKey(c => c.ProviderId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<Claim>()
            .HasOne(c => c.Plan)
            .WithMany(p => p.Claims)
            .HasForeignKey(c => c.PlanId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<MemberEnrollment>()
            .HasOne(me => me.User)
            .WithMany(u => u.MemberEnrollments)
            .HasForeignKey(me => me.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<MemberEnrollment>()
            .HasOne(me => me.Plan)
            .WithMany(p => p.MemberEnrollments)
            .HasForeignKey(me => me.PlanId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Prescription>()
            .HasOne(p => p.User)
            .WithMany(u => u.Prescriptions)
            .HasForeignKey(p => p.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Prescription>()
            .HasOne(p => p.Provider)
            .WithMany(pr => pr.Prescriptions)
            .HasForeignKey(p => p.ProviderId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<Appointment>()
            .HasOne(a => a.User)
            .WithMany(u => u.Appointments)
            .HasForeignKey(a => a.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Appointment>()
            .HasOne(a => a.Provider)
            .WithMany(p => p.Appointments)
            .HasForeignKey(a => a.ProviderId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
