export function isMaintenanceExempt(path: string) {
  if (process.env.NODE_ENV === 'development') return true;

  const pathname = path.replace(/\/$/, '');
  return pathname === '/admin' || pathname.startsWith('/admin/') ||
    ['/manutencao', '/calendario-academico', '/consulta-diploma', '/consulta-historico'].includes(pathname);
}
