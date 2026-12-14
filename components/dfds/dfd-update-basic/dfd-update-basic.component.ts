import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  effect,
  inject,
  signal
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { finalize, map, startWith } from 'rxjs';

// Angular Material
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

// Services, Models & Enums
import { ApiResponse } from '../../../../core/models/api-response.model';
import { MessageService } from '../../../../core/services/message.service';
import { Dfd } from '../../../models/dfd.model';
import { SislicUser } from '../../../models/user.model';
import { Workplace } from '../../../models/workplace.model';
import { AuthService } from '../../../services/auth.service';
import { DfdService } from '../../../services/dfd.service';

export interface DfdUpdateBasicDialogData {
  dfd: Dfd;
}

interface ErrorMessage {
  type: string;
  message: string;
}

@Component({
  selector: 'app-dfd-update-basic-component',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatAutocompleteModule,
    MatProgressSpinnerModule,
    MatIconModule
  ],
  templateUrl: './dfd-update-basic.component.html',
  styleUrl: './dfd-update-basic.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DfdUpdateBasicComponent implements OnInit {
  // ==========================================
  // Injeção de Dependências
  // ==========================================
  protected readonly data = inject<DfdUpdateBasicDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<DfdUpdateBasicComponent>);
  private readonly fb = inject(FormBuilder);
  private readonly dfdService = inject(DfdService);
  private readonly authService = inject(AuthService);
  private readonly messageService = inject(MessageService);
  private readonly destroyRef = inject(DestroyRef);

  // ==========================================
  // Propriedades e Estado Reativo
  // ==========================================
  protected updateDfdForm!: FormGroup;

  protected readonly workplacesOptions = signal<Workplace[]>([]);
  protected readonly filteredWorkplaces = signal<Workplace[]>([]);
  protected readonly isSubmitting = signal<boolean>(false);

  protected readonly currentUser = computed(() => this.authService.currentUser() as SislicUser | null);

  protected readonly errorMessages: Record<string, ErrorMessage[]> = {
    dfd_number: [
      { type: 'required', message: 'O número do DFD é obrigatório.' }
    ],
    workplace_id: [
      { type: 'required', message: 'O local de trabalho é obrigatório.' },
      { type: 'invalidOption', message: 'Selecione um local de trabalho válido da lista.' }
    ]
  };

  constructor() {
    effect(() => {
      const submitting = this.isSubmitting();

      if (!this.updateDfdForm) return;

      if (submitting) {
        this.updateDfdForm.disable({ emitEvent: false });
      } else {
        this.updateDfdForm.enable({ emitEvent: false });
      }
    });
  }

  // ==========================================
  // Ciclo de Vida (Hooks)
  // ==========================================
  ngOnInit(): void {
    this.initForm();
    this.setupWorkplaces();
    this.setupAutocompleteFilter();
    this.populateForm();
  }

  // ==========================================
  // Métodos Acessíveis pelo Template
  // ==========================================
  protected displayWorkplaceFn(workplace: Workplace | null): string {
    return workplace && workplace.name ? workplace.name : '';
  }

  protected onSubmit(): void {
    if (this.updateDfdForm.invalid) {
      this.updateDfdForm.markAllAsTouched();
      return;
    }

    const rawValue = this.updateDfdForm.getRawValue();
    const selectedWorkplace = rawValue.workplace_id as Workplace;

    this.isSubmitting.set(true);

    const payload = {
      dfd_number: rawValue.dfd_number,
      workplace_id: selectedWorkplace.id
    };

    this.dfdService.updateDfd(this.data.dfd.id, payload)
      .pipe(
        finalize(() => this.isSubmitting.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response: ApiResponse) => {
          this.messageService.showMessage(response?.message || 'Informações do DFD atualizadas com sucesso!');
          
          const apiData = (response as any)?.data;

          const updatedDfd = apiData || {
            ...this.data.dfd,
            dfd_number: payload.dfd_number,
            workplace: selectedWorkplace,
            workplace_id: selectedWorkplace.id
          };

          this.dialogRef.close(updatedDfd);
        },
        error: (err) => {
          const fallbackError = 'Erro ao atualizar as informações do DFD.';
          this.messageService.showMessage(err?.error?.message || fallbackError);
        }
      });
  }

  // ==========================================
  // Métodos Privados
  // ==========================================
  private initForm(): void {
    this.updateDfdForm = this.fb.group({
      dfd_number: ['', [Validators.required]],
      workplace_id: [null, [Validators.required, this.requireObjectValidator]]
    });
  }

  private populateForm(): void {
    if (!this.data?.dfd) return;

    this.updateDfdForm.patchValue({
      dfd_number: this.data.dfd.dfd_number || '',
      workplace_id: this.data.dfd.workplace || null
    });
  }

  private setupWorkplaces(): void {
    const userWorkplaces = this.currentUser()?.professional?.workplaces;
    const list = userWorkplaces && userWorkplaces.length > 0 ? userWorkplaces : [];

    this.workplacesOptions.set(list);
    this.filteredWorkplaces.set(list);
  }

  private setupAutocompleteFilter(): void {
    const workplaceControl = this.updateDfdForm.get('workplace_id');

    if (!workplaceControl) return;

    workplaceControl.valueChanges
      .pipe(
        startWith(workplaceControl.value),
        map(value => {
          const name = typeof value === 'string' ? value : value?.name;
          return name ? this.filterWorkplaces(name) : this.workplacesOptions().slice();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(filtered => {
        this.filteredWorkplaces.set(filtered);
      });
  }

  private filterWorkplaces(name: string): Workplace[] {
    const filterValue = name.toLowerCase();
    return this.workplacesOptions().filter(option =>
      option.name?.toLowerCase().includes(filterValue)
    );
  }

  private requireObjectValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (value && (typeof value !== 'object' || !value.id)) {
      return { invalidOption: true };
    }
    return null;
  }
}