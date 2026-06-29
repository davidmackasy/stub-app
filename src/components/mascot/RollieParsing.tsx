import { Rollie } from "./Rollie";

type RollieParsingProps = {
  message?: string;
};

/** Shown while vision/OCR is reading a receipt. */
export function RollieParsing({ message = "Reading receipt…" }: RollieParsingProps) {
  return (
    <div className="flex min-h-[280px] flex-col items-center justify-center" role="status">
      <Rollie size={48} stamping ariaHidden={false} />
      <p className="mt-4 text-sm text-clay">{message}</p>
    </div>
  );
}
