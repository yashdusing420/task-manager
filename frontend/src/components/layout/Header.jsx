export default function Header({ navigate }) {
  const goHome = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    navigate('/');
  };

  return (
    <header className="header">
      <div className="container header-inner">
        <a href="/" className="brand" onClick={goHome}>
          <img src="/favicon.svg" alt="" width="30" height="30" />
          Task Manager
        </a>
        <span className="muted header-tagline">Organise your daily work</span>
      </div>
    </header>
  );
}
