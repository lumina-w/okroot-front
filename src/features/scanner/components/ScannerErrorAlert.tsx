interface ScannerErrorAlertProps {
  message: string;
}

export function ScannerErrorAlert({ message }: ScannerErrorAlertProps) {
  return (
    <div
      role="alert"
      className="text-body-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2"
    >
      {message}
    </div>
  );
}
