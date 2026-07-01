export const Roles = {
    ADMIN: 'ADMIN',
    MODERATOR: 'MODERATOR',
    USER: 'USER'
  } as const;
  
  export type UserRole = typeof Roles[keyof typeof Roles];