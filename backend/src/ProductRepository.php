<?php
declare(strict_types=1);

final class ProductRepository
{
    public function __construct(private PDO $db) {}

    public function all(string $search = ''): array
    {
        $statement = $this->db->prepare(
            'SELECT id, name, description, price, quantity, created_at, updated_at
             FROM products WHERE name LIKE :search ORDER BY id DESC');
        $statement->execute(['search' => '%' . $search . '%']);
        return array_map([$this, 'normalize'], $statement->fetchAll());
    }

    public function find(int $id): ?array
    {
        $statement = $this->db->prepare('SELECT * FROM products WHERE id = :id');
        $statement->execute(['id' => $id]);
        $product = $statement->fetch();
        return $product ? $this->normalize($product) : null;
    }

    public function create(array $data): array
    {
        $statement = $this->db->prepare(
            'INSERT INTO products (name, description, price, quantity)
             VALUES (:name, :description, :price, :quantity)');
        $statement->execute($data);
        return $this->find((int) $this->db->lastInsertId());
    }

    public function update(int $id, array $data): ?array
    {
        if ($this->find($id) === null) return null;
        $data['id'] = $id;
        $statement = $this->db->prepare(
            'UPDATE products SET name=:name, description=:description,
             price=:price, quantity=:quantity WHERE id=:id');
        $statement->execute($data);
        return $this->find($id);
    }

    public function delete(int $id): bool
    {
        $statement = $this->db->prepare('DELETE FROM products WHERE id = :id');
        $statement->execute(['id' => $id]);
        return $statement->rowCount() > 0;
    }

    private function normalize(array $product): array
    {
        $product['id'] = (int) $product['id'];
        $product['price'] = (float) $product['price'];
        $product['quantity'] = (int) $product['quantity'];
        return $product;
    }
}
