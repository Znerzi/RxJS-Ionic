<?php
declare(strict_types=1);

final class ProductController
{
    public function __construct(private ProductRepository $products) {}

    public function index(string $search): void
    {
        Response::json($this->products->all($search), 'Products loaded.');
    }

    public function show(int $id): void
    {
        $product = $this->products->find($id);
        if ($product === null) Response::error('Product not found.', 404);
        Response::json($product, 'Product loaded.');
    }

    public function store(array $body): void
    {
        $data = $this->validate($body);
        Response::json($this->products->create($data), 'Product created.', 201);
    }

    public function update(int $id, array $body): void
    {
        $product = $this->products->update($id, $this->validate($body));
        if ($product === null) Response::error('Product not found.', 404);
        Response::json($product, 'Product updated.');
    }

    public function destroy(int $id): void
    {
        if (!$this->products->delete($id)) Response::error('Product not found.', 404);
        Response::json(null, 'Product deleted.');
    }

    private function validate(array $body): array
    {
        $name = trim((string) ($body['name'] ?? ''));
        $description = trim((string) ($body['description'] ?? ''));
        $price = filter_var($body['price'] ?? null, FILTER_VALIDATE_FLOAT);
        $quantity = filter_var($body['quantity'] ?? null, FILTER_VALIDATE_INT);

        if ($name === '' || mb_strlen($name) > 120)
            Response::error('Name is required and must be at most 120 characters.', 422);
        if (mb_strlen($description) > 1000)
            Response::error('Description must be at most 1000 characters.', 422);
        if ($price === false || $price < 0)
            Response::error('Price must be zero or higher.', 422);
        if ($quantity === false || $quantity < 0)
            Response::error('Quantity must be a whole number, zero or higher.', 422);

        return ['name' => $name, 'description' => $description ?: null,
            'price' => $price, 'quantity' => $quantity];
    }
}
