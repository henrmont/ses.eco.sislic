import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe, NgClass, UpperCasePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ComponentType } from '@angular/cdk/portal';
import { Overlay } from '@angular/cdk/overlay';
import { NgxMaskPipe } from 'ngx-mask';

// Angular Material Modules
import { MatStepperModule } from '@angular/material/stepper';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

// Core & Models
import { Dfd } from '../../../models/dfd.model';
import { AuthService } from '../../../services/auth.service';

// Subcomponentes de Edição (Dialogs)
import { DfdUpdateBasicComponent, DfdUpdateBasicDialogData } from '../dfd-update-basic/dfd-update-basic.component';

export interface ObjectTypeOption {
  key: string;
  label: string;
}

export interface ProcurementMethodOption {
  key: string;
  label: string;
  requiresArpFields?: boolean;
}

@Component({
  selector: 'app-dfd-update',
  standalone: true,
  imports: [
    DatePipe,
    CurrencyPipe,
    UpperCasePipe,
    NgClass,
    NgxMaskPipe,
    MatStepperModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatCardModule,
    MatDialogModule
  ],
  templateUrl: './dfd-update.component.html',
  styleUrl: './dfd-update.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DfdUpdateComponent implements OnInit {
  // Injeção de Dependências
  private readonly authService = inject(AuthService);
  private readonly dialogRef = inject(MatDialogRef<DfdUpdateComponent>);
  private readonly dialog = inject(MatDialog);
  private readonly overlay = inject(Overlay);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly data = inject<{ dfd?: Dfd }>(MAT_DIALOG_DATA, { optional: true });
  protected readonly currentUser = computed(() => this.authService.currentUser());
  protected readonly orgaoFixo = 'SECRETARIA DE ESTADO DE SAÚDE – SES/MT';

  // Estado reativo do DFD utilizando Signal
  protected readonly dfd = signal<Dfd | null>(null);

  // Opções do Item 1 (Objeto)
  protected readonly objectTypeOptions: ObjectTypeOption[] = [
    { key: 'MATERIAL_CONSUMO', label: 'Material de consumo' },
    { key: 'MATERIAL_PERMANENTE', label: 'Material permanente' },
    { key: 'EQUIPAMENTO_TI', label: 'Equipamento/Dispositivo de TI (Não Patrimoniável)' },
    { key: 'SERVICO_NAO_CONTINUADO', label: 'Serviço não continuado' },
    { key: 'SERVICO_CONTINUADO_SEM_DEDICACAO', label: 'Serviço continuado SEM dedicação exclusiva de mão de obra' },
    { key: 'SERVICO_CONTINUADO_COM_DEDICACAO', label: 'Serviço continuado COM dedicação exclusiva de mão de obra' }
  ];

  // Opções do Item 2 (Forma de Contratação) conforme o documento oficial
  protected readonly procurementMethodOptions: ProcurementMethodOption[] = [
    { key: 'MODALIDADES_14133', label: 'Modalidades da Lei nº 14.133/21 e (Decreto nº 1.525/2022 – Regulamentação)' },
    { key: 'UTILIZACAO_ARP', label: 'Utilização à ARP - Órgão Participante', requiresArpFields: true },
    { key: 'ADESAO_ARP', label: 'Adesão à ARP de outro Órgão', requiresArpFields: true },
    { key: 'DISPENSA_INEXIGIBILIDADE', label: 'Dispensa/Inexigibilidade (Lei nº 14.133/21 e Decreto Estadual/MT nº 1.126 de 2021)' }
  ];

  ngOnInit(): void {
    if (this.data?.dfd) {
      this.dfd.set(this.data.dfd);
    }
  }

  // Métodos de verificação do Item 1
  protected isObjectTypeSelected(key: string): boolean {
    const currentDfd = this.dfd();
    if (!currentDfd?.object_type) return false;
    if (Array.isArray(currentDfd.object_type)) {
      return currentDfd.object_type.includes(key);
    }
    return currentDfd.object_type.split(',').map(s => s.trim()).includes(key);
  }

  // Métodos de verificação do Item 2
  protected isProcurementMethodSelected(key: string): boolean {
    const currentDfd = this.dfd();
    if (!currentDfd?.procurement_method) return false;
    return currentDfd.procurement_method === key;
  }

  // ==========================================
  // Ações de Abertura de Modais
  // ==========================================

  protected changeBasicInfo(): void {
    const currentDfd = this.dfd();
    if (!currentDfd) return;

    this.openDialog<DfdUpdateBasicComponent, DfdUpdateBasicDialogData>(
      DfdUpdateBasicComponent,
      { dfd: currentDfd },
      '600px'
    );
  }

  // Ações do Item 1
  protected editObjectTypes(): void {
    // Modal para editar opções do objeto
  }

  protected editDemandDescription(): void {
    // Modal para editar justificativa/descrição da demanda (1.1)
  }

  // Ação para editar somente a Forma de Contratação / ARP
  protected editProcurementMethod(): void {
    // Lógica para abrir modal de seleção da forma de contratação (e dados de ARP se aplicável)
  }

  // Ação dedicada para editar a necessidade e justificativa do ETP
  protected editEtpRequirement(): void {
    // Lógica para abrir modal da necessidade de ETP (Sim/Não) e justificativa
  }

  // Ações do Item 3 (Justificativa da Necessidade)
  protected editNeedJustification(): void {
    // Modal para editar o texto da Justificativa da Necessidade (Item 3)
  }

  protected editDfdItems(): void {
    // Modal para incluir/editar/remover itens e quantitativos da tabela (Item 3.1)
  }

  protected editQuantityEstimationBasis(): void {
    // Modal para editar a Memória de Cálculo / Estimativa de Quantitativo (Item 3.2)
  }

  // Ações do Item 4 (Valor Estimado e PTA)
  protected editBudgetData(): void {
    // Modal para editar valor estimado e dados da dotação orçamentária
  }

  // Ações do Item 5 (Data Pretendida)
  protected editTargetProcurementDate(): void {
    // Modal para selecionar/editar a data ou período pretendido para a contratação
  }

  // Ações do Item 6 (Planejamento Estratégico)
  protected editStrategicPlanningAlignment(): void {
    // Modal para editar a justificativa do Alinhamento ao PTA e Planejamento Estratégico
  }

  // Ações do Item 7 (Grau de Prioridade)
  protected editPriorityLevel(): void {
    // Modal para editar a justificativa e/ou nível do grau de prioridade
  }

  // Ações do Item 8 (Equipe de Planejamento)
  protected editRequesterMember(): void {
    // Modal para editar/alterar o Integrante Requisitante
  }

  protected editApproverMember(): void {
    // Modal para editar/alterar a Autoridade Aprovadora ("De Acordo")
  }

  protected close(): void {
    this.dialogRef.close(false);
  }

  // ==========================================
  // Métodos Privados Auxiliares
  // ==========================================

  private openDialog<T, D, R = any>(
    component: ComponentType<T>,
    data: D,
    width = '500px',
    height = 'auto'
  ): void {
    this.dialog.open(component, {
      width,
      height,
      disableClose: true,
      autoFocus: false,
      scrollStrategy: this.overlay.scrollStrategies.noop(),
      data
    })
    .afterClosed()
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe((result: R) => {
      if (result) {
        this.handleDfdChange(result);
      }
    });
  }

  private handleDfdChange(updatedData: any): void {
    if (typeof updatedData === 'object') {
      this.dfd.update((current) => {
        if (!current) return updatedData;
        return {
          ...current,
          ...updatedData
        };
      });
    }
  }
}