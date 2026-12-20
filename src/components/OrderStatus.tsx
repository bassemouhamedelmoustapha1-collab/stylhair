import { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useCart } from '../lib/cart';
import { HOME_TITLE, navigate } from '../lib/router';

/** Retour après paiement : confirmation (succès) ou annulation. */
export default function OrderStatus({ status }: { status: 'confirmed' | 'cancelled' }) {
  const { clear } = useCart();

  useEffect(() => {
    if (status === 'confirmed') clear();
    document.title = `${status === 'confirmed' ? 'Commande confirmée' : 'Commande annulée'} | STYL HAIR`;
    return () => {
      document.title = HOME_TITLE;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const confirmed = status === 'confirmed';

  return (
    <section className="flex min-h-screen flex-col items-center justify-center gap-8 bg-ink px-6 text-center">
      <h1 className="font-display text-4xl text-cream md:text-5xl">
        {confirmed ? 'Merci pour votre commande' : 'Commande annulée'}
      </h1>
      <p className="max-w-md text-mist">
        {confirmed
          ? 'Vous recevrez un e-mail de confirmation de la part du prestataire de paiement.'
          : 'Aucun paiement n’a été effectué. Votre panier est toujours disponible.'}
      </p>
      <a
        href="/"
        onClick={(e) => {
          e.preventDefault();
          navigate('/');
        }}
        className="inline-flex items-center gap-3 text-[0.7rem] uppercase tracking-[0.3em] text-gold"
      >
        <ArrowLeft className="h-4 w-4" />
        Retour à l'accueil
      </a>
    </section>
  );
}
