/** Small print wherever we compare a game to someone else's. */
export default function BrandNote({ brand }: { brand: string }) {
  return (
    <p className="gd-note">
      Baithak&rsquo;s games are our own. We aren&rsquo;t connected to {brand}, which belongs to its owner.
    </p>
  );
}
