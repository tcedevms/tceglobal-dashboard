type LoaderProps = {
  className?: string;
  title?:string
};

export const Loader: React.FC<LoaderProps> = ({ className,title=" Chargement du budget annuel…" }) => (
  <div className="flex items-center justify-center py-16">
    <div className="flex flex-col items-center gap-3">
      <div className="w-10 h-10 border-4 border-gray-200 border-t-green-500 rounded-full animate-spin" />
      <span className={`text-md text-gray-500 ${className ?? ""}`}>
       {title}
      </span>
    </div>
  </div>
);
