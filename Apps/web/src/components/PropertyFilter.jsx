import React from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { LISTING_TYPE_OPTIONS } from "@/lib/listingTypes.js";

const PropertyFilter = ({ filters, setFilters, onSearch }) => {
  return (
    <div className="bg-card rounded-xl xs:rounded-xl sm:rounded-2xl shadow-lg p-4 xs:p-4 sm:p-5 md:p-6">
      <div className="grid grid-cols-1 xs:grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 xs:gap-3 sm:gap-4">
        <Input
          placeholder="Location"
          value={filters.location || ""}
          onChange={(e) => setFilters({ ...filters, location: e.target.value })}
          className="text-foreground"
          aria-label="Search by location"
        />

        <Select
          value={filters.listingType || "all"}
          onValueChange={(value) => setFilters({ ...filters, listingType: value })}
        >
          <SelectTrigger aria-label="Listing type">
            <SelectValue placeholder="Listing type" />
          </SelectTrigger>
          <SelectContent>
            {LISTING_TYPE_OPTIONS.map((type) => (
              <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.propertyType || "all"}
          onValueChange={(value) =>
            setFilters({ ...filters, propertyType: value })
          }
        >
          <SelectTrigger aria-label="Property Type">
            <SelectValue placeholder="Property Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="Villa">Villa</SelectItem>
            <SelectItem value="Apartment">Apartment</SelectItem>
            <SelectItem value="Shortlet">Shortlet</SelectItem>
            <SelectItem value="Duplex">Duplex</SelectItem>
            <SelectItem value="Semi-Detached">Semi-Detached</SelectItem>
            <SelectItem value="Detached">Detached</SelectItem>
            <SelectItem value="Bungalow">Bungalow</SelectItem>
            <SelectItem value="Terrace">Terrace</SelectItem>
          </SelectContent>
        </Select>

        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            min="0"
            placeholder="Min price"
            aria-label="Minimum price"
            value={filters.minPrice || ""}
            onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
          />
          <Input
            type="number"
            min="0"
            placeholder="Max price"
            aria-label="Maximum price"
            value={filters.maxPrice || ""}
            onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            min="0"
            placeholder="Min sqm"
            aria-label="Minimum area in square metres"
            value={filters.minArea || ""}
            onChange={(e) => setFilters({ ...filters, minArea: e.target.value })}
          />
          <Input
            type="number"
            min="0"
            placeholder="Max sqm"
            aria-label="Maximum area in square metres"
            value={filters.maxArea || ""}
            onChange={(e) => setFilters({ ...filters, maxArea: e.target.value })}
          />
        </div>

        <Select
          value={filters.bedrooms || ""}
          onValueChange={(value) => setFilters({ ...filters, bedrooms: value })}
        >
          <SelectTrigger aria-label="Bedrooms">
            <SelectValue placeholder="Bedrooms" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any</SelectItem>
            <SelectItem value="1">1+</SelectItem>
            <SelectItem value="2">2+</SelectItem>
            <SelectItem value="3">3+</SelectItem>
            <SelectItem value="4">4+</SelectItem>
            <SelectItem value="5">5+</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.status || "all"}
          onValueChange={(value) => setFilters({ ...filters, status: value })}
        >
          <SelectTrigger aria-label="Status">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="Available">Available</SelectItem>
            <SelectItem value="Sold">Sold</SelectItem>
            <SelectItem value="Rented">Rented</SelectItem>
          </SelectContent>
        </Select>

        <Button onClick={onSearch} className="w-full" aria-label="Search properties">
          <Search className="w-4 h-4 mr-2" />
          Search
        </Button>
      </div>
    </div>
  );
};

export default PropertyFilter;