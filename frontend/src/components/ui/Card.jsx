const Card = ({ children, className = '', padding = true }) => {
  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${className}`}>
      {padding ? <div className="p-6">{children}</div> : children}
    </div>
  );
};

export default Card;