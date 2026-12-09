import { GameCurrent, GameLowest, GameBundle, GameInfo, LowestData } from '../types';
import { BundleResponse } from '../new_types';
import { CurrencyCode, getCountryForCurrency } from '../utils/currency';

const apiKey = import.meta.env.VITE_ITAD_API_KEY;
const ITAD_BASE_URL = '/api/itad';

export const fetchPrices = async (
  gameIds: string[],
  currency: CurrencyCode = 'EUR'
) => {
  if (!gameIds.length) return [];

  const country = getCountryForCurrency(currency);
  const url = `${ITAD_BASE_URL}/games/prices/v2?key=${apiKey}&country=${country}&nondeals=true`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(gameIds),
    });

    if (!response.ok) throw new Error('Error en la petición');

    const data = await response.json();
    console.log(data);
    return data;
  } catch (error) {
    console.log(error);
    console.error('Error al realizar la petición:', error);
    throw error;
  }
};

export const fetchLowPrice = async (gameName: string) => {
  const url = `${ITAD_BASE_URL}/games/historylow/v1?key=${apiKey}`;
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify([gameName]),
    });

    if (!response.ok) throw new Error('Error en la petición');

    const data = await response.json();
    const firstGame = data?.[0]?.low;

    if (firstGame) {
      const { price, cut, shop } = firstGame;

      return {
        priceNew: price.amount,
        cut,
        shop: shop.name,
      };
    } else {
      console.log('No se encontraron datos de juegos.');
      return null;
    }
  } catch (error) {
    console.error('Error al realizar la petición:', error);
    throw error;
  }
};

export const fetchBundles = async (gameName: string) => {
  const url = `${ITAD_BASE_URL}/games/bundles/v2?key=${apiKey}&id=${gameName}`;
  try {
    const response = await fetch(url);

    if (!response.ok) throw new Error('Error en la petición');

    const data = await response.json();
    console.log(data);

    let bundles: BundleResponse[] = [];
    if (data.list?.length) {
      bundles = data.list.map((bundle: BundleResponse) => ({
        title: bundle.title,
        bundle: bundle.page.name,
        expiry: bundle.expiry,
      }));
    }

    console.log(bundles);
    return bundles;
  } catch (error) {
    console.error('Error al realizar la petición:', error);
    throw error;
  }
};

export const fetchGameInfo = async (gameName: string) => {
  console.log(gameName);
  const url = `${ITAD_BASE_URL}/games/info/v2?key=${apiKey}&id=${gameName}`;
  try {
    const response = await fetch(url);

    if (!response.ok) throw new Error('Error en la petición');

    const data = await response.json();
    console.log(data);
    return data;
  } catch (error) {
    console.error('Error al realizar la petición:', error);
    throw error;
  }
};