Appunti chiamate Curl

chiamata per prendere il tocken di autorizzazione

curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@secretsanta.local","password":"admin123"}'




curl http://localhost:3001/me \
  -H "Authorization: Bearer QUI_IL_TUO_TOKEN"



  curl http://localhost:3001/admin/groups \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInJvbGUiOiJBRE1JTiIsImlhdCI6MTc2NDI1MDUwNCwiZXhwIjoxNzY0ODU1MzA0fQ.-FT_9TRTmgakU_uGb1znEZcZA0zrcGvJhMd3JW2P6k8"


================
Esempio: creiamo un utente “Mario” nella Famiglia B (supponendo groupId: 1, familyId: 2):

  curl -X POST http://localhost:3001/admin/users \
  -H "Content-Type: application/json" \
  -H "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInJvbGUiOiJBRE1JTiIsImlhdCI6MTc2NDI1MDUwNCwiZXhwIjoxNzY0ODU1MzA0fQ.-FT_9TRTmgakU_uGb1znEZcZA0zrcGvJhMd3JW2P6k8" \
  -d '{
    "name": "Mario Rossi",
    "email": "mario@example.com",
    "password": "mario123",
    "groupId": 1,
    "familyId": 2,
    "role": "USER"
  }'

======
lettura lettera di Mario

curl http://localhost:3001/me/letter \
  -H "Authorization: Bearer TOKEN_DI_MARIO"

  scrittura lettera

  curl -X POST http://localhost:3001/me/letter \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN_DI_MARIO" \
  -d '{
    "text": "Caro Babbo Natale, mi piacerebbe un libro di programmazione e una felpa della Roma."
  }'
