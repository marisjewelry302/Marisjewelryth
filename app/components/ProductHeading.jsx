export default function ProductHeading({ code, name, language }) {
  return (
    <div className="product-heading">
      <h1 className="product-heading-code" data-product-title>{code}</h1>
      <p className="product-heading-name" data-product-name lang={language}>{name}</p>
    </div>
  );
}
