# V2 API Test Suite

# Backend API Tests

Comprehensive test suite for backend V2 API endpoints.

## Structure

```
__tests__/
├── v2/
│   ├── constants.ts                    # Global test constants (HTTP_STATUS, etc.)
│   └── ducks/
│       ├── ducks.constants.ts          # Duck-specific constants and fixtures
│       ├── ducks.v2.test.ts           # Duck details & connections tests
│       ├── ducks-many.v2.test.ts      # Locked ducks tests
│       └── ducks-achievements.v2.test.ts # Achievements tests
```

## Running Tests

### Run all duck tests:
```bash
yarn test backend/api/__tests__/v2/ducks
```

### Run specific test file:
```bash
yarn test backend/api/__tests__/v2/ducks/ducks.v2.test.ts
yarn test backend/api/__tests__/v2/ducks/ducks-many.v2.test.ts
yarn test backend/api/__tests__/v2/ducks/ducks-achievements.v2.test.ts
```

## Test Coverage

### ducks.v2.test.ts (16 tests)
- ✅ GET /:assetId - Duck details
  - Valid assetId
  - Different duck data
  - Error handling
  - Null/undefined assetId
  - Special characters
  - Empty/undefined responses
  
- ✅ GET /:assetId/connections - Duck connections
  - Valid connections
  - Empty connections
  - Cache errors
  - Multiple connections
  - Null handling
  - Large datasets (100+)
  - Complex nested data
  - Concurrent requests
  - Maximum length assetId

### ducks-many.v2.test.ts (13 tests)
- ✅ GET /locked-on/:addressId
  - Valid addressId with locked ducks
  - Empty results
  - Different sort options
  - Large datasets (100+)
  - Cache errors
  - Size parameter validation
  - Null responses
  - Different rarities
  - Special characters
  - Concurrent requests
  - Maximum length addressId
  - Timeout errors
  - Sort by different fields

### ducks-achievements.v2.test.ts (15 tests)
- ✅ GET /nft/achievement
  - All achievement types
  - Individual achievement validation
  - Response structure consistency
  - Reward ordering
  - Empty ACHIEVEMENT_TYPES
  - Null ACHIEVEMENT_TYPES
  - Undefined ACHIEVEMENT_TYPES
  - JSON content type
  - Concurrent requests
  - Data immutability
  - Positive rewards validation
  - Unique IDs validation

## Constants Files

### constants.ts (Global)
- HTTP_STATUS codes
- COMMON_ERROR_MESSAGES
- RESPONSE_FIELDS
- TEST_TIMEOUTS

### ducks.constants.ts (Duck-specific)
- VALID_ASSET_IDS
- INVALID_ASSET_IDS
- VALID_ADDRESS_IDS
- Mock data generators:
  - `createMockDuck(overrides?)`
  - `createMockConnections(assetId, count?)`
  - `createMockLockedDucks(count?)`
- DUCKS_ERROR_MESSAGES
- DUCKS_API_ENDPOINTS
- SORT_OPTIONS

## Coverage Goals

- ✅ 100% statement coverage on details.ts
- ✅ 100% statement coverage on many.ts
- ✅ 100% statement coverage on achievements.ts
- ✅ All edge cases covered
- ✅ Error scenarios tested
- ✅ Concurrent request handling
- ✅ Large dataset handling
- ✅ Special character handling

## Best Practices

1. **Use constants**: Import from constants files instead of hardcoding
2. **Mock cleanup**: All tests have proper afterAll cleanup
3. **Descriptive names**: Test names clearly describe what they test
4. **Edge cases**: Cover null, undefined, empty, and error scenarios
5. **Concurrent testing**: Test multiple simultaneous requests
6. **Large datasets**: Test with 100+ items to ensure scalability

## Structure

```
api/__tests__/
├── setup/
│   ├── testApp.ts          # Test Express app configuration
│   ├── mockData.ts         # Mock data and constants
│   ├── testUtils.ts        # Utility functions for testing
│   └── jest.setup.ts       # Jest global setup
└── v2/
    ├── ducks.test.ts       # Tests for /api/v2/ducks endpoints
    ├── turtles.test.ts     # Tests for /api/v2/turtles endpoints
    ├── animals.test.ts     # Tests for mutants, canines, felines, eagles, items
    ├── addresses.test.ts   # Tests for /api/v2/addresses endpoints
    ├── ducklings.test.ts   # Tests for /api/v2/ducklings endpoints
    └── integration.test.ts # Integration tests across all V2 endpoints
```

## V2 Endpoints Tested

### Animal Endpoints (Individual)
- `GET /api/v2/{animal}/:assetId` - Get specific animal by ID
- `GET /api/v2/{animal}/:assetId/connections` - Get animal connections
- `GET /api/v2/{animal}/locked-on/:addressId` - Get locked animals on address
- `GET /api/v2/{animal}/nft/achievement` - Get achievement types

Where `{animal}` can be: `ducks`, `turtles`, `mutants`, `canines`, `felines`, `eagles`, `items`

### Ducklings Endpoints
- `GET /api/v2/ducklings/feed/:address` - Get feed information for address

### Address Endpoints (Collections)
- `GET /api/v2/addresses/:address/ducks` - Get all ducks for address
- `GET /api/v2/addresses/:address/ducks/locked` - Get locked ducks for address
- `GET /api/v2/addresses/:address/{animal}` - Get all animals for address

## Test Coverage

### 🎯 **High Coverage Areas**

1. **Happy Path Scenarios**
   - Valid asset ID requests
   - Valid address requests
   - Successful data retrieval
   - Proper response structure validation

2. **Error Handling**
   - Invalid asset IDs
   - Non-existent assets
   - Invalid addresses
   - Service unavailability
   - Network timeouts

3. **Edge Cases**
   - Empty responses
   - Malformed URLs
   - Special characters in IDs
   - Extremely large/small pagination values
   - Concurrent requests

4. **Parameter Validation**
   - Pagination (page, size)
   - Sorting (sortBy, sortOrder)
   - Filtering (details, huntDetails, canBreed, generation)
   - Type-specific filters

5. **Integration Scenarios**
   - Cross-service interactions
   - Full user journey flows
   - Data consistency validation
   - Performance testing

## Running Tests

### All V2 Tests
```bash
npm run test:v2
```

### Specific Test Files
```bash
# Ducks tests only
npx jest api/__tests__/v2/ducks.test.ts

# Address tests only
npx jest api/__tests__/v2/addresses.test.ts

# Integration tests only
npx jest api/__tests__/v2/integration.test.ts
```

### With Coverage
```bash
npx jest --config=jest.v2.config.js --coverage
```

### Watch Mode
```bash
npx jest --config=jest.v2.config.js --watch
```

## Test Configuration

The tests use a custom Jest configuration (`jest.v2.config.js`) with:
- TypeScript support via ts-jest
- Custom test environment setup
- Module path mapping for shared utilities
- Coverage reporting with 80% thresholds
- Proper timeout handling

## Mock Strategy

### Service Mocking
All external services are mocked to ensure:
- Tests run in isolation
- Predictable test results
- No external dependencies
- Fast execution

### Data Mocking
Comprehensive mock data in `mockData.ts` includes:
- Valid/invalid asset IDs
- Test addresses
- Sample animal data
- Achievement types
- Error responses

## Key Test Patterns

### 1. Response Structure Validation
```typescript
validateApiResponse(response, 200);
validatePaginationResponse(response);
validateSingleEntityResponse(response);
```

### 2. Common Error Scenarios
```typescript
commonTestPatterns.testInvalidAssetId(endpoint, request(app));
commonTestPatterns.testInvalidAddress(endpoint, request(app));
```

### 3. Service Mock Setup
```typescript
mockCacheService.fetchDuck.mockResolvedValue(MOCK_DUCK_DATA);
mockCacheService.fetchDuck.mockRejectedValue(new Error('Service error'));
```

## Real Data Integration

To use real data instead of mocks:

1. Update `mockData.ts` with actual asset IDs and addresses
2. Replace mock service calls with real service implementations
3. Ensure proper test database setup for integration tests

### Example Real Data Updates
```typescript
// In mockData.ts
export const MOCK_ADDRESSES = {
    VALID_ADDRESS: '3P8VL9uJTe1ks1L6GXE1GRhKFZ2tSsQjuTq', // Replace with real address
    EMPTY_ADDRESS: '3P1EmptyAddressWithNoDucksOrAssets1',     // Replace with real empty address
};

export const MOCK_ASSET_IDS = {
    VALID_DUCK: '4GzYk5nR5hWKGHQQFPJmzRLEJc1KjLhJG7Qv2Nj8rKxS', // Replace with real duck ID
    // ... etc
};
```

## Contributing

When adding new V2 endpoints:

1. Add endpoint tests to appropriate test file
2. Update mock data if needed
3. Add integration test scenarios
4. Update this README
5. Ensure coverage thresholds are met

## Troubleshooting

### Common Issues

1. **Import Errors**: Check module path mapping in jest config
2. **Timeout Errors**: Increase timeout in jest.setup.ts
3. **Mock Issues**: Ensure mocks are cleared between tests
4. **Coverage Issues**: Check that all edge cases are covered

### Debug Mode
```bash
# Run with debug output
DEBUG=* npx jest --config=jest.v2.config.js

# Run specific test with debugging
node --inspect-brk ./node_modules/.bin/jest --config=jest.v2.config.js --runInBand api/__tests__/v2/ducks.test.ts
```