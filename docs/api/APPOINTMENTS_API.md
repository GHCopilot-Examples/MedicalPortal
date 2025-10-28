# Appointments API

The Appointments API manages patient appointments with healthcare providers, including booking, viewing, and canceling appointments.

## Base Path

```
/api/appointments
```

## Endpoints

### GET /api/appointments

Retrieve all appointments for the authenticated user.

#### Authentication Required
Yes - JWT Bearer token

#### Example Request

```bash
curl -X GET http://localhost:5000/api/appointments \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### Success Response (200 OK)

```json
[
  {
    "id": 1,
    "appointmentDate": "2024-11-05T10:00:00Z",
    "durationMinutes": 30,
    "appointmentType": "Annual Checkup",
    "reason": "Yearly physical examination",
    "status": "Scheduled",
    "notes": null,
    "provider": {
      "id": 1,
      "name": "Dr. Sarah Johnson",
      "specialty": "Family Medicine",
      "practiceName": "Seattle Family Health"
    }
  }
]
```

Appointments are returned in chronological order (earliest first).

---

### POST /api/appointments

Book a new appointment with a healthcare provider.

#### Authentication Required
Yes - JWT Bearer token

#### Request Body

```json
{
  "providerId": 1,
  "appointmentDate": "2024-11-05T10:00:00Z",
  "durationMinutes": 30,
  "appointmentType": "Annual Checkup",
  "reason": "Yearly physical examination"
}
```

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| providerId | integer | Yes | - | ID of the healthcare provider |
| appointmentDate | datetime | Yes | - | Date and time of appointment |
| durationMinutes | integer | No | 30 | Duration in minutes |
| appointmentType | string | No | null | Type of appointment |
| reason | string | No | null | Reason for visit |

#### Example Request

```bash
curl -X POST http://localhost:5000/api/appointments \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "providerId": 1,
    "appointmentDate": "2024-11-05T10:00:00Z",
    "durationMinutes": 30,
    "appointmentType": "Annual Checkup",
    "reason": "Yearly physical examination"
  }'
```

#### Success Response (200 OK)

```json
{
  "id": 42,
  "appointmentDate": "2024-11-05T10:00:00Z",
  "durationMinutes": 30,
  "appointmentType": "Annual Checkup",
  "reason": "Yearly physical examination",
  "status": "Scheduled",
  "notes": null,
  "provider": {
    "id": 1,
    "name": "Dr. Sarah Johnson",
    "specialty": "Family Medicine",
    "practiceName": "Seattle Family Health"
  }
}
```

#### Error Responses

**400 Bad Request** - Provider not found
```json
{
  "message": "Provider not found"
}
```

**400 Bad Request** - Time slot not available
```json
{
  "message": "This time slot is not available"
}
```

---

### DELETE /api/appointments/{id}

Cancel an existing appointment.

#### Authentication Required
Yes - JWT Bearer token (user must own the appointment)

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| id | integer | Appointment ID |

#### Example Request

```bash
curl -X DELETE http://localhost:5000/api/appointments/1 \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### Success Response (200 OK)

```json
{
  "message": "Appointment cancelled successfully"
}
```

#### Error Responses

**404 Not Found** - Appointment doesn't exist or user doesn't own it
```json
{
  "message": "Appointment not found"
}
```

---

## Data Models

### AppointmentDto

```typescript
interface AppointmentDto {
  id: number;
  appointmentDate: Date;
  durationMinutes: number;
  appointmentType?: string;
  reason?: string;
  status: string;                 // "Scheduled" | "Completed" | "Cancelled" | "NoShow"
  notes?: string;
  provider: ProviderSummaryDto;
}
```

### BookAppointmentRequest

```typescript
interface BookAppointmentRequest {
  providerId: number;
  appointmentDate: Date;
  durationMinutes?: number;       // Default: 30
  appointmentType?: string;
  reason?: string;
}
```

### ProviderSummaryDto

```typescript
interface ProviderSummaryDto {
  id: number;
  name: string;
  specialty?: string;
  practiceName?: string;
}
```

## Appointment Status

| Status | Description |
|--------|-------------|
| Scheduled | Appointment is confirmed and upcoming |
| Completed | Appointment has been completed |
| Cancelled | Appointment was cancelled |
| NoShow | Patient did not show up for the appointment |

## Common Appointment Types

- Annual Checkup
- Follow-up Visit
- Sick Visit
- Consultation
- Procedure
- Lab Work
- Vaccination
- Wellness Visit
- Urgent Care

## Business Logic

### Appointment Booking Rules

1. **Provider Validation**: The provider must exist in the system
2. **Time Slot Availability**: The selected time slot must not conflict with existing appointments for the same provider
3. **User Authorization**: Only the authenticated user can book appointments for themselves
4. **Status**: New appointments are automatically set to "Scheduled" status

### Appointment Cancellation Rules

1. **Ownership**: Users can only cancel their own appointments
2. **Status Update**: Cancelled appointments have their status updated to "Cancelled"
3. **Timestamp**: The `UpdatedAt` field is automatically updated to the current time
4. **Soft Delete**: Appointments are not deleted but marked as cancelled

### Time Slot Conflict Detection

The system performs a simple conflict check:
- Same provider
- Same appointment date/time
- Not cancelled

**Note**: This is a basic implementation. Production systems should consider:
- Overlapping time slots (start/end times)
- Buffer time between appointments
- Provider working hours
- Provider availability calendar

## Example Usage

### JavaScript/TypeScript

```typescript
// Get all appointments
async function getUserAppointments(token: string): Promise<AppointmentDto[]> {
  const response = await fetch('http://localhost:5000/api/appointments', {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch appointments');
  }

  return response.json();
}

// Book an appointment
async function bookAppointment(
  appointmentData: BookAppointmentRequest,
  token: string
): Promise<AppointmentDto> {
  const response = await fetch('http://localhost:5000/api/appointments', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(appointmentData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to book appointment');
  }

  return response.json();
}

// Cancel an appointment
async function cancelAppointment(
  appointmentId: number,
  token: string
): Promise<void> {
  const response = await fetch(
    `http://localhost:5000/api/appointments/${appointmentId}`,
    {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to cancel appointment');
  }
}
```

### React Component Example

```typescript
import { useState, useEffect } from 'react';

function AppointmentsList() {
  const [appointments, setAppointments] = useState<AppointmentDto[]>([]);
  const [loading, setLoading] = useState(true);
  const token = sessionStorage.getItem('authToken');

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      setLoading(true);
      const data = await getUserAppointments(token!);
      setAppointments(data);
    } catch (error) {
      console.error('Failed to load appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id: number) => {
    if (!confirm('Are you sure you want to cancel this appointment?')) {
      return;
    }

    try {
      await cancelAppointment(id, token!);
      // Reload appointments after cancellation
      await loadAppointments();
    } catch (error) {
      console.error('Failed to cancel appointment:', error);
      alert('Failed to cancel appointment');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h2>My Appointments</h2>
      {appointments.length === 0 ? (
        <p>No appointments scheduled</p>
      ) : (
        appointments.map(appt => (
          <div key={appt.id} className="appointment-card">
            <h3>{appt.provider.name}</h3>
            <p>{appt.provider.specialty}</p>
            <p>
              {new Date(appt.appointmentDate).toLocaleString()}
            </p>
            <p>Duration: {appt.durationMinutes} minutes</p>
            {appt.appointmentType && <p>Type: {appt.appointmentType}</p>}
            {appt.reason && <p>Reason: {appt.reason}</p>}
            <p>Status: {appt.status}</p>
            
            {appt.status === 'Scheduled' && (
              <button onClick={() => handleCancel(appt.id)}>
                Cancel Appointment
              </button>
            )}
          </div>
        ))
      )}
    </div>
  );
}
```

### Booking Form Example

```typescript
function BookAppointmentForm({ providerId, onSuccess }: Props) {
  const [formData, setFormData] = useState({
    appointmentDate: '',
    durationMinutes: 30,
    appointmentType: 'Consultation',
    reason: ''
  });
  const token = sessionStorage.getItem('authToken');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const appointmentData: BookAppointmentRequest = {
        providerId,
        appointmentDate: new Date(formData.appointmentDate),
        durationMinutes: formData.durationMinutes,
        appointmentType: formData.appointmentType,
        reason: formData.reason
      };

      await bookAppointment(appointmentData, token!);
      onSuccess();
    } catch (error) {
      console.error('Failed to book appointment:', error);
      alert('Failed to book appointment');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Date & Time:
        <input
          type="datetime-local"
          value={formData.appointmentDate}
          onChange={e => setFormData({...formData, appointmentDate: e.target.value})}
          required
        />
      </label>

      <label>
        Duration (minutes):
        <input
          type="number"
          value={formData.durationMinutes}
          onChange={e => setFormData({...formData, durationMinutes: parseInt(e.target.value)})}
          min="15"
          step="15"
          required
        />
      </label>

      <label>
        Appointment Type:
        <select
          value={formData.appointmentType}
          onChange={e => setFormData({...formData, appointmentType: e.target.value})}
        >
          <option value="Annual Checkup">Annual Checkup</option>
          <option value="Consultation">Consultation</option>
          <option value="Follow-up Visit">Follow-up Visit</option>
          <option value="Sick Visit">Sick Visit</option>
        </select>
      </label>

      <label>
        Reason for Visit:
        <textarea
          value={formData.reason}
          onChange={e => setFormData({...formData, reason: e.target.value})}
          placeholder="Describe your symptoms or reason for visit..."
        />
      </label>

      <button type="submit">Book Appointment</button>
    </form>
  );
}
```

## Testing

```bash
# Get all appointments
curl -X GET http://localhost:5000/api/appointments \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Book an appointment
curl -X POST http://localhost:5000/api/appointments \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "providerId": 1,
    "appointmentDate": "2024-11-05T10:00:00Z",
    "durationMinutes": 30,
    "appointmentType": "Annual Checkup",
    "reason": "Yearly physical"
  }'

# Cancel an appointment
curl -X DELETE http://localhost:5000/api/appointments/1 \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Future Enhancements

- Add appointment rescheduling endpoint
- Implement advanced time slot availability checking
- Add appointment reminders (email/SMS)
- Add provider working hours and schedules
- Add appointment notes from provider
- Add video appointment support (telemedicine)
- Add appointment history with visit summaries
- Add recurring appointments
- Implement buffer time between appointments
- Add patient check-in functionality

## Related Documentation

- [API Overview](./API_OVERVIEW.md)
- [Providers API](./PROVIDERS_API.md)
- [Authentication API](./AUTH_API.md)
