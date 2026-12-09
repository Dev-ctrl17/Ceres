import { useState, useEffect } from 'react';
import supabase from '@/lib/supabaseClient';
import { PROPERTY_CARD_COLUMNS, PUBLIC_PROPERTY_STATUS } from '@/lib/propertyFields.js';
import { rewriteMediaContent } from '@/lib/mediaUrls.js';
import {
  LISTING_TYPES,
  buildListingTypeQueryFilter,
  matchesListingType,
  normalizeListingType,
} from '@/lib/listingTypes.js';

export const useProperties = (filters = {}) => {
  const [properties, setProperties] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const fetchProperties = async () => {
      setLoading(true);
      try {
        const page = Math.max(1, Number.parseInt(filters.page, 10) || 1);
        const pageSize = 24;
        const requestedType = filters.listingType ?? filters.purpose ?? LISTING_TYPES.ALL;
        const listingType = normalizeListingType(requestedType);
        const queryFilter = buildListingTypeQueryFilter(listingType);
        const records = [];
        let offset = 0;

        while (true) {
          let query = supabase
            .from('properties')
            .select(PROPERTY_CARD_COLUMNS)
            .eq('status', PUBLIC_PROPERTY_STATUS)
            .order('created_at', { ascending: false });

          if (filters.status && filters.status !== 'all') {
            query = query.eq('status', filters.status);
          }
          if (queryFilter) query = query.or(queryFilter);
          if (filters.propertyType && filters.propertyType !== 'all') {
            query = query.ilike('property_type', `%${filters.propertyType}%`);
          }
          if (filters.location) query = query.ilike('location', `%${filters.location}%`);
          if (filters.bedrooms && filters.bedrooms !== 'all') {
            query = query.gte('bedrooms', Number.parseInt(filters.bedrooms, 10));
          }
          if (filters.minPrice !== '' && filters.minPrice !== undefined) {
            query = query.gte('price', Number(filters.minPrice));
          }
          if (filters.maxPrice !== '' && filters.maxPrice !== undefined) {
            query = query.lte('price', Number(filters.maxPrice));
          }
          if (filters.minArea !== '' && filters.minArea !== undefined) {
            query = query.gte('area_sqm', Number(filters.minArea));
          }
          if (filters.maxArea !== '' && filters.maxArea !== undefined) {
            query = query.lte('area_sqm', Number(filters.maxArea));
          }

          const { data, error } = await query
            .range(offset, offset + 999)
            .abortSignal(controller.signal);
          if (error) throw error;

          records.push(...(data || []));
          if (!data || data.length < 1000) break;
          offset += 1000;
        }

        const filteredRecords = records.filter((property) => matchesListingType(property.purpose, listingType));
        if (!active) return;
        setProperties(rewriteMediaContent(
          filteredRecords.slice((page - 1) * pageSize, page * pageSize),
          'property-images',
        ));
        setTotal(filteredRecords.length);
      } catch (err) {
        if (!active || err?.name === 'AbortError') return;
        console.error('useProperties error:', err);
        setProperties([]);
        setTotal(0);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProperties();

    return () => {
      active = false;
      controller.abort();
    };
  }, [
    filters.status,
    filters.purpose,
    filters.listingType,
    filters.propertyType,
    filters.location,
    filters.bedrooms,
    filters.minPrice,
    filters.maxPrice,
    filters.minArea,
    filters.maxArea,
    filters.page,
  ]);

  return { properties, loading, total };
};