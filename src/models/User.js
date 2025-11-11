User = {
    id: UUID,          // Internal DB ID
    keycloakId: UUID,  // ID from Keycloak
    email: string,
    fullName: string,
    avatarUrl: string,
    createdAt: Date,
    updatedAt: Date
  }