import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput,
  IonItem, IonNote, IonSpinner, IonTextarea, IonTitle, IonToolbar,
  ToastController } from '@ionic/angular';
import { finalize } from 'rxjs';
import { ProductInput } from '../../models/product.model';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-product-form', standalone: true,
  templateUrl: './product-form.page.html', styleUrl: './product-form.page.scss',
  imports: [ReactiveFormsModule, RouterLink, IonBackButton, IonButton, IonButtons,
    IonContent, IonHeader, IonInput, IonItem, IonNote, IonSpinner, IonTextarea,
    IonTitle, IonToolbar],
})
export class ProductFormPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly formBuilder = inject(FormBuilder);
  private productId: number | null = null;
  isLoading = false;
  isSaving = false;
  serverError = '';

  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(120)]],
    description: ['', [Validators.maxLength(1000)]],
    price: [0, [Validators.required, Validators.min(0)]],
    quantity: [0, [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)]],
  });

  get isEditMode(): boolean { return this.productId !== null; }

  constructor(private readonly route: ActivatedRoute, private readonly router: Router,
    private readonly productService: ProductService,
    private readonly toastController: ToastController) {}

  ngOnInit(): void {
    const rawId = this.route.snapshot.paramMap.get('id');
    if (!rawId) return;
    this.productId = Number(rawId);
    this.isLoading = true;
    this.productService.getById(this.productId).pipe(
      takeUntilDestroyed(this.destroyRef), finalize(() => this.isLoading = false),
    ).subscribe({
      next: (product) => this.form.patchValue({ ...product, description: product.description ?? '' }),
      error: () => this.serverError = 'Product not found or API is unavailable.',
    });
  }

  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.isSaving) return;
    this.isSaving = true;
    this.serverError = '';
    const input = this.form.getRawValue() as ProductInput;
    const request$ = this.productId === null
      ? this.productService.create(input) : this.productService.update(this.productId, input);
    request$.pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.isSaving = false)).subscribe({
      next: async () => {
        const toast = await this.toastController.create({ message: `Product ${this.isEditMode ? 'updated' : 'created'}.`, duration: 1800, color: 'success' });
        await toast.present();
        await this.router.navigateByUrl('/products');
      },
      error: (error) => this.serverError = error.error?.message ?? 'Save failed. Check the API.',
    });
  }
}
