"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search } from "lucide-react";
import Image from "next/image";

interface Product {
  stacklineSku: string;
  title: string;
  categoryName: string;
  subCategoryName: string;
  imageUrls: string[];
}

export default function Home() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [subCategories, setSubCategories] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(
    undefined
  );
  const [selectedSubCategory, setSelectedSubCategory] = useState<
    string | undefined
  >(undefined);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [subLoading, setSubLoading] = useState(false);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const productsController = useRef<AbortController | null>(null);
  const subController = useRef<AbortController | null>(null);
  const requestSeq = useRef(0);

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => setCategories(data.categories))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    setSelectedSubCategory(undefined);

    if (subController.current) {
      subController.current.abort();
    }

    if (!selectedCategory) {
      setSubCategories([]);
      return;
    }

    const controller = new AbortController();
    subController.current = controller;
    setSubLoading(true);

    fetch(
      `/api/subcategories?category=${encodeURIComponent(selectedCategory)}`,
      { signal: controller.signal }
    )
      .then((res) => res.json())
      .then((data) => setSubCategories(data.subCategories))
      .catch((err) => {
        if (err.name !== "AbortError") setSubCategories([]);
      })
      .finally(() => setSubLoading(false));
  }, [selectedCategory]);

  const limit = 20;

  const fetchProducts = (nextOffset = 0, replace = false) => {
    if (productsController.current) {
      productsController.current.abort();
    }
    const controller = new AbortController();
    productsController.current = controller;

    const requestId = ++requestSeq.current;

    if (nextOffset === 0) {
      setLoading(true);
      setError(null);
    } else {
      setLoadingMore(true);
    }

    const params = new URLSearchParams();
    if (search) params.append("search", search);
    if (selectedCategory) params.append("category", selectedCategory);
    if (selectedSubCategory) params.append("subCategory", selectedSubCategory);
    params.append("limit", String(limit));
    params.append("offset", String(nextOffset));

    fetch(`/api/products?${params.toString()}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((data) => {
        if (requestId !== requestSeq.current) return;
        setProducts((prev) =>
          replace ? data.products : [...prev, ...data.products]
        );
        setHasMore(data.offset + data.products.length < data.total);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setError("Failed to load products. Please retry.");
        if (replace) {
          setProducts([]);
          setHasMore(false);
        }
      })
      .finally(() => {
        if (requestId === requestSeq.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      });
  };

  useEffect(() => {
    setProducts([]);
    setOffset(0);
    setHasMore(true);
    fetchProducts(0, true);
    return () => {
      productsController.current?.abort();
      subController.current?.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, selectedCategory, selectedSubCategory]);

  const handleLoadMore = () => {
    const nextOffset = offset + limit;
    setOffset(nextOffset);
    fetchProducts(nextOffset, false);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-4xl font-bold mb-6">StackShop</h1>

          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select
              value={selectedCategory}
              onValueChange={(value) => setSelectedCategory(value || undefined)}
            >
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {selectedCategory && (
              <Select
                value={selectedSubCategory}
                onValueChange={(value) =>
                  setSelectedSubCategory(value || undefined)
                }
                disabled={subLoading}
              >
                <SelectTrigger className="w-full md:w-[200px]">
                  <SelectValue
                    placeholder={
                      subLoading ? "Loading..." : "All Subcategories"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {subCategories.map((subCat) => (
                    <SelectItem key={subCat} value={subCat}>
                      {subCat}
                    </SelectItem>
                  ))}
                  {!subLoading && subCategories.length === 0 && (
                    <SelectItem value="" disabled>
                      No subcategories
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            )}

            {(search || selectedCategory || selectedSubCategory) && (
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setSelectedCategory(undefined);
                  setSelectedSubCategory(undefined);
                }}
              >
                Clear Filters
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {error && (
          <div className="text-center py-4">
            <p className="text-destructive mb-2">{error}</p>
            <Button variant="outline" onClick={() => fetchProducts(offset, true)}>
              Retry
            </Button>
          </div>
        )}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading products...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No products found</p>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-4">
              Showing {products.length} products
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => {
                const primaryImage = product.imageUrls[0] ?? "/globe.svg";
                return (
                  <Card
                    key={product.stacklineSku}
                    className="h-full hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => router.push(`/product/${product.stacklineSku}`)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        router.push(`/product/${product.stacklineSku}`);
                      }
                    }}
                  >
                    <CardHeader className="p-0">
                      <div className="relative h-48 w-full overflow-hidden rounded-t-lg bg-muted">
                        <Image
                          src={primaryImage}
                          alt={product.title}
                          fill
                          className="object-contain p-4"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = "/globe.svg";
                          }}
                        />
                      </div>
                    </CardHeader>
                    <CardContent className="pt-4">
                      <CardTitle className="text-base line-clamp-2 mb-2">
                        {product.title}
                      </CardTitle>
                      <CardDescription className="flex gap-2 flex-wrap">
                        <Badge variant="secondary">{product.categoryName}</Badge>
                        <Badge variant="outline">{product.subCategoryName}</Badge>
                      </CardDescription>
                    </CardContent>
                    <CardFooter>
                      <span className="text-sm font-medium text-primary">
                        View details
                      </span>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
            {hasMore && (
              <div className="flex justify-center mt-6">
                <Button onClick={handleLoadMore} disabled={loadingMore}>
                  {loadingMore ? "Loading..." : "Load more"}
                </Button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
