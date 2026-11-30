function App() {
  return (
    <main style={{ maxWidth: '480px', margin: '0 auto', padding: '24px 16px' }}>
      <header style={{ borderBottom: '1px dashed var(--border-dashed)', paddingBottom: '16px' }}>
        <h1 style={{ fontSize: '20px', fontWeight: 700 }}>Conta Certa</h1>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
          Base visual e tipografia configuradas.
        </p>
      </header>

      <section style={{ marginTop: '24px' }}>
        <span style={{ fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
          Teste de alinhamento numérico
        </span>
        <p className="mono" style={{ fontSize: '28px', fontWeight: 700, marginTop: '4px' }}>
          R$ 0,00
        </p>
      </section>
    </main>
  );
}

export default App;