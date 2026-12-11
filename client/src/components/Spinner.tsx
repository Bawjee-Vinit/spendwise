export default function Spinner({ fullPage = false }: { fullPage?: boolean }) {
  return (
    <div
      className={`d-flex justify-content-center align-items-center ${fullPage ? 'min-vh-100' : 'py-5'}`}
      role="status"
    >
      <div className="spinner-border sw-spinner" />
      <span className="visually-hidden">Loading</span>
    </div>
  );
}
