export function isMaintenanceExempt(path: string) {
  const pathname = path.replace(/\/$/, '');
  return pathname === '/admin' || pathname.startsWith('/admin/') ||
    ['/manutencao', '/calendario-academico', '/consulta-diploma', '/consulta-historico'].includes(pathname);
}
