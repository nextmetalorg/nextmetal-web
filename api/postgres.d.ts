declare module 'postgres' {
  // Minimal module declaration to satisfy TypeScript when the package is not installed.
  export default function postgres(connection: string, options?: any): any;
}

