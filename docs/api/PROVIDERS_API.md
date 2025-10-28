# Providers API

The Providers API manages the healthcare provider directory, allowing users to search and view healthcare provider information.

## Base Path

```
/api/providers
```

## Endpoints

### GET /api/providers

Retrieve all healthcare providers.

#### Authentication Required
No - Public endpoint

#### Example Request

```bash
curl -X GET http://localhost:5000/api/providers
```

#### Success Response (200 OK)

```json
[
  {
    "id": 1,
    "npi": "1234567890",
    "name": "Dr. Sarah Johnson",
    "specialty": "Family Medicine",
    "practiceName": "Seattle Family Health",
    "address": "123 Medical Plaza",
    "city": "Seattle",
    "state": "WA",
    "zipCode": "98101",
    "phone": "206-555-0100",
    "email": "contact@seattlefamilyhealth.com",
    "networkStatus": "InNetwork",
    "acceptingPatients": true,
    "rating": 4.8
  }
]
```

---

### GET /api/providers/{id}

Retrieve detailed information about a specific provider.

#### Authentication Required
No - Public endpoint

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| id | integer | Provider ID |

#### Example Request

```bash
curl -X GET http://localhost:5000/api/providers/1
```

#### Success Response (200 OK)

```json
{
  "id": 1,
  "npi": "1234567890",
  "name": "Dr. Sarah Johnson",
  "specialty": "Family Medicine",
  "practiceName": "Seattle Family Health",
  "address": "123 Medical Plaza",
  "city": "Seattle",
  "state": "WA",
  "zipCode": "98101",
  "phone": "206-555-0100",
  "email": "contact@seattlefamilyhealth.com",
  "networkStatus": "InNetwork",
  "acceptingPatients": true,
  "rating": 4.8
}
```

#### Error Responses

**404 Not Found**
```json
{
  "message": "Provider not found"
}
```

---

### GET /api/providers/search

Search for providers by specialty, city, or name.

#### Authentication Required
No - Public endpoint

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| specialty | string | No | Filter by provider specialty |
| city | string | No | Filter by city |
| name | string | No | Filter by provider name (partial match) |

#### Example Request

```bash
# Search by specialty
curl -X GET "http://localhost:5000/api/providers/search?specialty=Cardiology"

# Search by city
curl -X GET "http://localhost:5000/api/providers/search?city=Seattle"

# Search by name
curl -X GET "http://localhost:5000/api/providers/search?name=Johnson"

# Combine filters
curl -X GET "http://localhost:5000/api/providers/search?specialty=Family%20Medicine&city=Seattle"
```

#### Success Response (200 OK)

Returns an array of providers matching the search criteria (same format as GET /api/providers).

---

### GET /api/providers/specialties

Get a list of all available specialties.

#### Authentication Required
No - Public endpoint

#### Example Request

```bash
curl -X GET http://localhost:5000/api/providers/specialties
```

#### Success Response (200 OK)

```json
[
  "Cardiology",
  "Dermatology",
  "Family Medicine",
  "Internal Medicine",
  "Neurology",
  "Orthopedics",
  "Pediatrics"
]
```

---

### GET /api/providers/cities

Get a list of all cities where providers are located.

#### Authentication Required
No - Public endpoint

#### Example Request

```bash
curl -X GET http://localhost:5000/api/providers/cities
```

#### Success Response (200 OK)

```json
[
  "Bellevue, WA",
  "Portland, OR",
  "Seattle, WA",
  "Tacoma, WA"
]
```

---

## Data Models

### ProviderDto

```typescript
interface ProviderDto {
  id: number;
  npi: string;                    // National Provider Identifier
  name: string;
  specialty?: string;
  practiceName?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  phone?: string;
  email?: string;
  networkStatus: string;          // "InNetwork" | "OutOfNetwork" | "Preferred"
  acceptingPatients: boolean;
  rating?: number;                // 0.0 to 5.0
}
```

## Network Status

| Status | Description |
|--------|-------------|
| InNetwork | Provider is in the insurance network with negotiated rates |
| OutOfNetwork | Provider is outside the network; higher out-of-pocket costs |
| Preferred | Preferred provider with best rates and benefits |

## Common Specialties

- Allergy and Immunology
- Anesthesiology
- Cardiology
- Dermatology
- Emergency Medicine
- Family Medicine
- Internal Medicine
- Neurology
- Obstetrics and Gynecology
- Oncology
- Ophthalmology
- Orthopedics
- Pediatrics
- Psychiatry
- Radiology
- Surgery
- Urology

## Example Usage

### JavaScript/TypeScript

```typescript
// Get all providers
async function getAllProviders(): Promise<ProviderDto[]> {
  const response = await fetch('http://localhost:5000/api/providers');
  
  if (!response.ok) {
    throw new Error('Failed to fetch providers');
  }
  
  return response.json();
}

// Search providers
async function searchProviders(
  specialty?: string,
  city?: string,
  name?: string
): Promise<ProviderDto[]> {
  const params = new URLSearchParams();
  if (specialty) params.append('specialty', specialty);
  if (city) params.append('city', city);
  if (name) params.append('name', name);
  
  const url = `http://localhost:5000/api/providers/search?${params}`;
  const response = await fetch(url);
  
  if (!response.ok) {
    throw new Error('Search failed');
  }
  
  return response.json();
}

// Get provider details
async function getProviderDetails(id: number): Promise<ProviderDto> {
  const response = await fetch(`http://localhost:5000/api/providers/${id}`);
  
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Provider not found');
    }
    throw new Error('Failed to fetch provider details');
  }
  
  return response.json();
}

// Get available specialties
async function getSpecialties(): Promise<string[]> {
  const response = await fetch('http://localhost:5000/api/providers/specialties');
  
  if (!response.ok) {
    throw new Error('Failed to fetch specialties');
  }
  
  return response.json();
}

// Get available cities
async function getCities(): Promise<string[]> {
  const response = await fetch('http://localhost:5000/api/providers/cities');
  
  if (!response.ok) {
    throw new Error('Failed to fetch cities');
  }
  
  return response.json();
}
```

### React Component Example

```typescript
import { useState, useEffect } from 'react';

function ProviderSearch() {
  const [providers, setProviders] = useState<ProviderDto[]>([]);
  const [specialties, setSpecialties] = useState<string[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [filters, setFilters] = useState({
    specialty: '',
    city: '',
    name: ''
  });

  useEffect(() => {
    // Load filter options
    Promise.all([
      getSpecialties(),
      getCities()
    ]).then(([specs, citiesList]) => {
      setSpecialties(specs);
      setCities(citiesList);
    });
  }, []);

  const handleSearch = async () => {
    const results = await searchProviders(
      filters.specialty || undefined,
      filters.city || undefined,
      filters.name || undefined
    );
    setProviders(results);
  };

  return (
    <div>
      <div className="filters">
        <select 
          value={filters.specialty}
          onChange={(e) => setFilters({...filters, specialty: e.target.value})}
        >
          <option value="">All Specialties</option>
          {specialties.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          value={filters.city}
          onChange={(e) => setFilters({...filters, city: e.target.value})}
        >
          <option value="">All Cities</option>
          {cities.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Provider name..."
          value={filters.name}
          onChange={(e) => setFilters({...filters, name: e.target.value})}
        />

        <button onClick={handleSearch}>Search</button>
      </div>

      <div className="results">
        {providers.map(provider => (
          <div key={provider.id} className="provider-card">
            <h3>{provider.name}</h3>
            <p>{provider.specialty}</p>
            <p>{provider.practiceName}</p>
            <p>{provider.city}, {provider.state}</p>
            <p>Network: {provider.networkStatus}</p>
            <p>Accepting Patients: {provider.acceptingPatients ? 'Yes' : 'No'}</p>
            {provider.rating && <p>Rating: {provider.rating.toFixed(1)} / 5.0</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
```

## Testing

```bash
# Get all providers
curl -X GET http://localhost:5000/api/providers

# Get provider by ID
curl -X GET http://localhost:5000/api/providers/1

# Search by specialty
curl -X GET "http://localhost:5000/api/providers/search?specialty=Cardiology"

# Search by city
curl -X GET "http://localhost:5000/api/providers/search?city=Seattle"

# Search by name
curl -X GET "http://localhost:5000/api/providers/search?name=Johnson"

# Combined search
curl -X GET "http://localhost:5000/api/providers/search?specialty=Family%20Medicine&city=Seattle&name=Johnson"

# Get specialties
curl -X GET http://localhost:5000/api/providers/specialties

# Get cities
curl -X GET http://localhost:5000/api/providers/cities
```

## Performance Considerations

- Provider data is relatively static and can be cached on the client
- Consider implementing pagination for large provider lists
- Search results should be cached for common queries
- Rating calculations may be expensive; consider pre-computing

## Future Enhancements

- Add distance-based search (geo-location)
- Add availability calendar
- Add reviews and ratings system
- Add photo and bio for providers
- Add languages spoken
- Add accepted insurance plans
- Add appointment booking integration

## Related Documentation

- [API Overview](./API_OVERVIEW.md)
- [Appointments API](./APPOINTMENTS_API.md)
- [Analytics Service](../services/ANALYTICS_SERVICE.md)
