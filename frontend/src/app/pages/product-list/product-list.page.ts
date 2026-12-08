import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AlertController, IonButton, IonButtons, IonCard, IonCardContent, IonCardHeader,
  IonCardSubtitle, IonCardTitle, IonChip, IonContent, IonFab, IonFabButton,
  IonHeader, IonIcon, IonList, IonRefresher, IonRefresherContent, IonSearchbar,
  IonSpinner, IonTitle, IonToolbar, ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, createOutline, trashOutline, cubeOutline } from 'ionicons/icons';
import {
  BehaviorSubject, Subject, catchError, combineLatest, debounceTime,
  distinctUntilChanged, finalize, of, startWith, switchMap, tap, take,
} from 'rxjs';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-product-list',
  standalone: true,
  templateUrl: './product-list.page.html',
  styleUrl: './product-list.page.scss',
  imports: [AsyncPipe, CurrencyPipe, ReactiveFormsModule, RouterLink, IonButton,
    IonButtons, IonCard, IonCardContent, IonCardHeader, IonCardSubtitle, IonCardTitle,
    IonChip, IonContent, IonFab, IonFabButton, IonHeader, IonIcon, IonList,
    IonRefresher, IonRefresherContent, IonSearchbar, IonSpinner, IonTitle, IonToolbar],
})
export class ProductListPage {
  private readonly destroyRef = inject(DestroyRef);
  private readonly refresh$ = new BehaviorSubject<void>(undefined);
  private readonly refreshFinished$ = new Subject<void>();
  readonly searchControl = new FormControl('', { nonNullable: true });
  loading = true;
  errorMessage = '';

  readonly products$ = combineLatest([
    this.searchControl.valueChanges.pipe(startWith(''), debounceTime(300), distinctUntilChanged()),
    this.refresh$,
  ]).pipe(
    tap(() => { this.loading = true; this.errorMessage = ''; }),
    switchMap(([search]) => this.productService.getAll(search).pipe(
      catchError(() => {
        this.errorMessage = 'Hindi makakonekta sa API. Tingnan ang backend at database.';
        return of([]);
      }),
      finalize(() => { this.loading = false; this.refreshFinished$.next(); }),
    )),
  );

  constructor(
    private readonly productService: ProductService,
    private readonly alertController: AlertController,
    private readonly toastController: ToastController,
  ) { addIcons({ add, createOutline, trashOutline, cubeOutline }); }

  refresh(event: CustomEvent): void {
    this.refreshFinished$.pipe(take(1), takeUntilDestroyed(this.destroyRef)).subscribe(() =>
      (event.target as unknown as { complete(): Promise<void> }).complete());
    this.refresh$.next();
  }

  async confirmDelete(id: number, name: string): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Delete product?', message: `Permanenteng tatanggalin ang “${name}”.`,
      buttons: [{ text: 'Cancel', role: 'cancel' },
        { text: 'Delete', role: 'destructive', handler: () => this.deleteProduct(id) }],
    });
    await alert.present();
  }

  private deleteProduct(id: number): void {
    this.productService.delete(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: async () => {
        this.refresh$.next();
        const toast = await this.toastController.create({ message: 'Product deleted.', duration: 1800, color: 'success' });
        await toast.present();
      },
      error: async () => {
        const toast = await this.toastController.create({ message: 'Delete failed.', duration: 2200, color: 'danger' });
        await toast.present();
      },
    });
  }
}
